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
});
