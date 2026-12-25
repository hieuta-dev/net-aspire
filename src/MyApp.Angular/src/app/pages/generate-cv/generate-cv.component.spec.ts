import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerateCvComponent } from './generate-cv.component';
import { GeneratedCv } from './cv.models';

const jobs = [
  { id: 1, title: 'Senior .NET Engineer', company: 'Northwind Labs' },
  { id: 2, title: 'Frontend Developer', company: 'Lumen Studio' },
];

const generated: GeneratedCv = {
  jobId: 2,
  jobTitle: 'Frontend Developer',
  company: 'Lumen Studio',
  generator: 'mock',
  cv: {
    fullName: 'Sample Candidate',
    headline: 'Frontend Developer',
    contact: [],
    summary: '',
    skills: [],
    experience: [],
    education: [],
    additional: [],
    gaps: [],
  },
};

describe('GenerateCvComponent', () => {
  let fixture: ComponentFixture<GenerateCvComponent>;
  let http: HttpTestingController;
  let page: HTMLElement;

  const pdf = (name = 'cv.pdf', type = 'application/pdf', content = '%PDF-1.7') =>
    new File([content], name, { type });
  const button = () => page.querySelector<HTMLButtonElement>('button[type="submit"]')!;

  async function chooseFile(file: File) {
    const input = page.querySelector<HTMLInputElement>('#cv-file')!;
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  async function chooseJob(id: string) {
    const select = page.querySelector<HTMLSelectElement>('#cv-job')!;
    select.value = id;
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  async function submit() {
    button().click();
    await fixture.whenStable();
    return http.expectOne('/api/cv/generate');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenerateCvComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(GenerateCvComponent);
    http = TestBed.inject(HttpTestingController);
    page = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  describe('with jobs', () => {
    beforeEach(async () => {
      http.expectOne('/api/jobs').flush(jobs);
      await fixture.whenStable();
    });

    it('lists the jobs as title and company', () => {
      const options = [...page.querySelectorAll('option')].map((o) => o.textContent?.trim());
      expect(options).toEqual([
        'Choose a job',
        'Senior .NET Engineer, Northwind Labs',
        'Frontend Developer, Lumen Studio',
      ]);
    });

    it('enables Generate only with a file and a job', async () => {
      expect(button().disabled).toBe(true);
      await chooseFile(pdf());
      expect(button().disabled).toBe(true);
      await chooseJob('2');
      expect(button().disabled).toBe(false);
    });

    it('rejects a file of the wrong type', async () => {
      await chooseJob('1');
      await chooseFile(pdf('cv.txt', 'text/plain'));
      expect(page.textContent).toContain('The file must be a PDF.');
      expect(button().disabled).toBe(true);
    });

    it('rejects a file over 5 MB and accepts one of exactly 5 MB', async () => {
      await chooseJob('1');
      await chooseFile(pdf('big.pdf', 'application/pdf', 'x'.repeat(5 * 1024 * 1024 + 1)));
      expect(page.textContent).toContain('The file must be 5 MB or smaller.');
      expect(button().disabled).toBe(true);
      await chooseFile(pdf('ok.pdf', 'application/pdf', 'x'.repeat(5 * 1024 * 1024)));
      expect(button().disabled).toBe(false);
    });

    it('posts the file and job as form data and shows the result', async () => {
      await chooseFile(pdf());
      await chooseJob('2');
      const request = await submit();

      const body = request.request.body as FormData;
      expect(request.request.method).toBe('POST');
      expect(request.request.headers.has('Content-Type')).toBe(false);
      expect((body.get('file') as File).name).toBe('cv.pdf');
      expect(body.get('jobId')).toBe('2');
      expect(button().disabled).toBe(true);

      request.flush(generated);
      await fixture.whenStable();
      expect(page.querySelector('app-cv-preview')?.textContent).toContain('Sample Candidate');
      expect(button().disabled).toBe(false);
    });

    it('shows the server message and clears the earlier result', async () => {
      await chooseFile(pdf());
      await chooseJob('2');
      (await submit()).flush(generated);
      await fixture.whenStable();

      const request = await submit();
      expect(page.querySelector('app-cv-preview')).toBeNull();
      request.flush('That file is not a CV.', { status: 422, statusText: 'Unprocessable' });
      await fixture.whenStable();
      expect(page.querySelector('[role="alert"]')?.textContent).toContain('That file is not a CV.');
    });

    it('shows a general message for other errors', async () => {
      await chooseFile(pdf());
      await chooseJob('1');
      (await submit()).flush('<pre>stack</pre>', { status: 500, statusText: 'Server Error' });
      await fixture.whenStable();
      expect(page.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
        'Unable to generate the CV.',
      );
    });
  });

  it('shows an error when jobs fail to load', async () => {
    http.expectOne('/api/jobs').flush('', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();
    expect(page.textContent).toContain('Unable to load jobs.');
    expect(page.querySelector('form')).toBeNull();
  });

  it('says so when there are no jobs', async () => {
    http.expectOne('/api/jobs').flush([]);
    await fixture.whenStable();
    expect(page.textContent).toContain('No open roles');
    expect(page.querySelector('form')).toBeNull();
  });
});
