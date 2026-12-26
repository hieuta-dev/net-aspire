import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';

export interface JobDescription {
  id: number;
  title: string;
  company: string;
  location: string;
  employmentType: string;
  salaryRange: string;
  summary: string;
  tags: string[];
  postedOn: string;
}

@Component({
  standalone: true,
  imports: [DatePipe],
  styleUrl: './jobs.component.css',
  template: `
    <header class="scene-panel">
      <h1>Jobs</h1>
      @if (!loading() && !error()) {
        <p class="count">{{ jobs().length }} open {{ jobs().length === 1 ? 'role' : 'roles' }}</p>
      }
      <input
        type="search"
        class="form-control"
        placeholder="Search by title"
        aria-label="Search jobs by title"
        (input)="search($event)"
      />
    </header>

    @if (loading()) {
      <p class="scene-panel"><em>Loading...</em></p>
    } @else if (error()) {
      <p role="alert" class="scene-panel text-danger">{{ error() }}</p>
    } @else if (jobs().length === 0) {
      <p class="scene-panel">No open roles right now.</p>
    } @else {
      <div class="grid-container">
        <ul class="grid">
          @for (job of jobs(); track job.id) {
            <li [style.--i]="$index % 12">
              <article>
                <h2>{{ job.title }}</h2>
                <p class="muted">{{ job.company }} · {{ job.location }}</p>
                <p class="summary">{{ job.summary }}</p>
                <ul class="tags" aria-label="Skills">
                  @for (tag of job.tags; track tag) {
                    <li>{{ tag }}</li>
                  }
                </ul>
                <footer class="muted">
                  <span>{{ job.employmentType }}</span>
                  <time [attr.datetime]="job.postedOn">{{ job.postedOn | date: 'mediumDate' }}</time>
                  <span class="salary">{{ job.salaryRange }}</span>
                </footer>
              </article>
            </li>
          }
        </ul>
      </div>
    }
  `,
})
export class JobsComponent implements OnInit {
  private readonly http = inject(HttpClient);

  readonly jobs = signal<JobDescription[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  private request?: Subscription;

  ngOnInit(): void {
    this.load();
  }

  search(event: Event): void {
    this.load({ search: (event.target as HTMLInputElement).value });
  }

  // HttpClient encodes the params, so a term may contain characters such as & and #.
  private load(params: { search?: string } = {}): void {
    // Drop the previous request, so a late response cannot replace a newer one.
    this.request?.unsubscribe();
    this.request = this.http.get<JobDescription[]>('/api/jobs', { params }).subscribe({
      next: jobs => {
        this.jobs.set(jobs);
        this.error.set('');
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load jobs.');
        this.loading.set(false);
      },
    });
  }
}
