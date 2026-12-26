import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { JobDescription } from '../jobs/jobs.component';
import { CvPreviewComponent } from './cv-preview.component';
import { GeneratedCv } from './cv.models';

const MAX_BYTES = 5 * 1024 * 1024;
// The statuses whose body is a message written for the user (spec/generate-cv/contract.md).
const MESSAGE_STATUSES = [400, 404, 422, 502];

@Component({
  standalone: true,
  imports: [CvPreviewComponent],
  styleUrl: './generate-cv.component.css',
  template: `
    <div class="controls scene-panel no-print">
      <h1>Generate CV</h1>

      @if (loadingJobs()) {
        <p><em>Loading jobs...</em></p>
      } @else if (jobsError()) {
        <p role="alert" class="text-danger">{{ jobsError() }}</p>
      } @else if (jobs().length === 0) {
        <p>No open roles to tailor a CV for.</p>
      } @else {
        <form (submit)="submit($event)" novalidate>
          <div class="mb-3">
            <label class="form-label" for="cv-file">Your CV (PDF, up to 5 MB)</label>
            <input
              id="cv-file"
              type="file"
              class="form-control"
              accept=".pdf,application/pdf"
              aria-describedby="cv-file-note"
              [disabled]="generating()"
              (change)="selectFile($event)"
            />
            <div id="cv-file-note" class="form-text">
              In AI mode your CV is sent to Anthropic. This app does not store it.
            </div>
            @if (fileError()) {
              <div class="text-danger" role="alert">{{ fileError() }}</div>
            }
          </div>

          <div class="mb-3">
            <label class="form-label" for="cv-job">Job</label>
            <select
              id="cv-job"
              class="form-select"
              [disabled]="generating()"
              (change)="selectJob($event)"
            >
              <option value="">Choose a job</option>
              @for (job of jobs(); track job.id) {
                <option [value]="job.id">{{ job.title }}, {{ job.company }}</option>
              }
            </select>
          </div>

          <button
            class="btn btn-primary"
            [class.busy]="generating()"
            type="submit"
            [disabled]="!file() || !jobId() || generating()"
          >
            {{ generating() ? 'Generating...' : 'Generate' }}
          </button>
        </form>
      }

      @if (error()) {
        <p class="mt-3 alert alert-danger" role="alert">{{ error() }}</p>
      }
    </div>

    @if (result(); as cv) {
      <app-cv-preview [cv]="cv" />
    }
  `,
})
export class GenerateCvComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  readonly jobs = signal<JobDescription[]>([]);
  readonly loadingJobs = signal(true);
  readonly jobsError = signal('');
  readonly file = signal<File | null>(null);
  readonly fileError = signal('');
  readonly jobId = signal('');
  readonly generating = signal(false);
  readonly error = signal('');
  readonly result = signal<GeneratedCv | null>(null);

  ngOnInit(): void {
    this.http.get<JobDescription[]>('/api/jobs').subscribe({
      next: (jobs) => {
        this.jobs.set(jobs);
        this.loadingJobs.set(false);
      },
      error: () => {
        this.jobsError.set('Unable to load jobs.');
        this.loadingJobs.set(false);
      },
    });
  }

  selectFile(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    const problem = file ? this.check(file) : '';
    this.fileError.set(problem);
    this.file.set(problem ? null : file);
  }

  selectJob(event: Event): void {
    this.jobId.set((event.target as HTMLSelectElement).value);
  }

  submit(event: Event): void {
    event.preventDefault();
    const file = this.file();
    if (!file || !this.jobId() || this.generating()) {
      return;
    }

    const body = new FormData();
    body.append('file', file);
    body.append('jobId', this.jobId());

    this.generating.set(true);
    this.error.set('');
    this.result.set(null);

    this.http
      .post<GeneratedCv>('/api/cv/generate', body)
      // Leaving the page cancels the request, so the API stops generating.
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.result.set(result);
          this.generating.set(false);
        },
        error: (response: HttpErrorResponse) => {
          const message = MESSAGE_STATUSES.includes(response.status) ? response.error : null;
          this.error.set(
            typeof message === 'string' && message ? message : 'Unable to generate the CV.',
          );
          this.generating.set(false);
        },
      });
  }

  private check(file: File): string {
    // Some systems report no MIME type, so fall back to the extension.
    const isPdf = file.type ? file.type === 'application/pdf' : /\.pdf$/i.test(file.name);
    if (!isPdf) {
      return 'The file must be a PDF.';
    }
    if (file.size === 0) {
      return 'A PDF file is required.';
    }
    return file.size > MAX_BYTES ? 'The file must be 5 MB or smaller.' : '';
  }
}
