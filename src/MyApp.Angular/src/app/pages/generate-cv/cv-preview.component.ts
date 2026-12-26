import { Component, input } from '@angular/core';

import { GeneratedCv } from './cv.models';

@Component({
  selector: 'app-cv-preview',
  standalone: true,
  styleUrl: './cv-preview.component.css',
  template: `
    @let data = cv();
    @let content = data.cv;

    <div class="actions scene-panel no-print">
      <p>Tailored for {{ data.jobTitle }} at {{ data.company }}</p>
      <button type="button" class="btn btn-primary" (click)="print()">Print / Save as PDF</button>
    </div>

    <article class="sheet cv-sheet">
      @if (data.generator === 'mock') {
        <p class="sample">Sample output</p>
      }

      <header>
        @if (content.fullName) {
          <h2>{{ content.fullName }}</h2>
        }
        @if (content.headline) {
          <p class="headline">{{ content.headline }}</p>
        }
        @if (content.contact.length) {
          <ul class="inline muted" aria-label="Contact">
            @for (line of content.contact; track $index) {
              <li>{{ line }}</li>
            }
          </ul>
        }
      </header>

      @if (content.summary) {
        <section>
          <h3>Summary</h3>
          <p>{{ content.summary }}</p>
        </section>
      }

      @if (content.skills.length) {
        <section>
          <h3>Skills</h3>
          <ul class="inline">
            @for (skill of content.skills; track $index) {
              <li class="chip">{{ skill }}</li>
            }
          </ul>
        </section>
      }

      @if (content.experience.length) {
        <section>
          <h3>Experience</h3>
          @for (item of content.experience; track $index) {
            <div class="cv-entry">
              <div class="entry-head">
                <h4>{{ item.title }}</h4>
                <span class="muted">{{ item.period }}</span>
              </div>
              <p class="muted">{{ item.organization }}</p>
              @if (item.highlights.length) {
                <ul>
                  @for (highlight of item.highlights; track $index) {
                    <li>{{ highlight }}</li>
                  }
                </ul>
              }
            </div>
          }
        </section>
      }

      @if (content.education.length) {
        <section>
          <h3>Education</h3>
          @for (item of content.education; track $index) {
            <div class="cv-entry">
              <div class="entry-head">
                <h4>{{ item.qualification }}</h4>
                <span class="muted">{{ item.period }}</span>
              </div>
              <p class="muted">{{ item.institution }}</p>
            </div>
          }
        </section>
      }

      @for (extra of content.additional; track $index) {
        @if (extra.items.length) {
          <section>
            <h3>{{ extra.heading }}</h3>
            <ul>
              @for (item of extra.items; track $index) {
                <li>{{ item }}</li>
              }
            </ul>
          </section>
        }
      }
    </article>

    @if (content.gaps.length) {
      <aside class="gaps no-print">
        <h3>Not found in your CV</h3>
        <ul>
          @for (gap of content.gaps; track $index) {
            <li>{{ gap }}</li>
          }
        </ul>
      </aside>
    }
  `,
})
export class CvPreviewComponent {
  readonly cv = input.required<GeneratedCv>();

  print(): void {
    window.print();
  }
}
