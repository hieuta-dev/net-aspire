import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { JobDescription, JobsComponent } from './jobs.component';

const job = (id: number): JobDescription => ({
  id,
  title: `Job ${id}`,
  company: 'Acme',
  location: 'Remote',
  employmentType: 'Full-time',
  salaryRange: '$1',
  summary: 'Summary',
  tags: ['C#'],
  postedOn: '2026-12-01',
});

describe('JobsComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JobsComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  async function render(respond: (http: HttpTestingController) => void): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(JobsComponent);
    fixture.detectChanges();
    respond(TestBed.inject(HttpTestingController));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders one tile per job', async () => {
    const element = await render(http => http.expectOne('/api/jobs').flush([job(1), job(2)]));

    expect(element.querySelectorAll('article').length).toBe(2);
    expect(element.querySelector('.count')?.textContent).toContain('2 open roles');
  });

  it('shows the empty state', async () => {
    const element = await render(http => http.expectOne('/api/jobs').flush([]));

    expect(element.textContent).toContain('No open roles right now.');
  });

  it('shows the error state', async () => {
    const element = await render(http =>
      http.expectOne('/api/jobs').flush('', { status: 500, statusText: 'Server Error' }),
    );

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Unable to load jobs.');
  });

  describe('search', () => {
    async function setup() {
      const fixture = TestBed.createComponent(JobsComponent);
      const http = TestBed.inject(HttpTestingController);
      fixture.detectChanges();
      http.expectOne('/api/jobs').flush([job(1), job(2)]);
      await fixture.whenStable();

      const element = fixture.nativeElement as HTMLElement;
      const type = (term: string) => {
        const input = element.querySelector('input')!;
        input.value = term;
        input.dispatchEvent(new Event('input'));
        return http.expectOne(request => request.params.get('search') === term);
      };
      return { fixture, element, type };
    }

    it('encodes special characters in the term', async () => {
      const { type } = await setup();

      expect(type('C# & C++').request.urlWithParams).toBe('/api/jobs?search=C%23%20%26%20C%2B%2B');
    });

    it('clears the error when a later search succeeds', async () => {
      const { fixture, element, type } = await setup();

      type('a').flush('', { status: 500, statusText: 'Server Error' });
      await fixture.whenStable();
      expect(element.querySelector('[role="alert"]')).not.toBeNull();

      type('ab').flush([job(1)]);
      await fixture.whenStable();
      expect(element.querySelector('[role="alert"]')).toBeNull();
      expect(element.querySelectorAll('article').length).toBe(1);
    });

    it('cancels the previous search', async () => {
      const { type } = await setup();

      const first = type('a');
      type('ab');

      expect(first.cancelled).toBe(true);
    });
  });
});
