import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { CvPreviewComponent } from './cv-preview.component';
import { CvContent, GeneratedCv } from './cv.models';

const full: CvContent = {
  fullName: 'Sample Candidate',
  headline: 'Engineer',
  contact: ['sample@example.com'],
  summary: 'Builds <b>services</b>.',
  skills: ['C#'],
  experience: [
    { title: 'Developer', organization: 'Acme', period: '2022', highlights: ['Shipped it'] },
  ],
  education: [{ qualification: 'BSc', institution: 'State University', period: '2020' }],
  additional: [{ heading: 'Languages', items: ['English'] }],
  gaps: ['Kafka'],
};

const empty: CvContent = {
  fullName: '',
  headline: '',
  contact: [],
  summary: '',
  skills: [],
  experience: [],
  education: [],
  additional: [],
  gaps: [],
};

describe('CvPreviewComponent', () => {
  let fixture: ComponentFixture<CvPreviewComponent>;
  let page: HTMLElement;

  async function render(cv: CvContent, generator: GeneratedCv['generator'] = 'claude') {
    fixture = TestBed.createComponent(CvPreviewComponent);
    fixture.componentRef.setInput('cv', {
      jobId: 1,
      jobTitle: 'Engineer',
      company: 'Northwind Labs',
      generator,
      cv,
    });
    page = fixture.nativeElement;
    await fixture.whenStable();
  }

  const headings = () => [...page.querySelectorAll('h3')].map((h) => h.textContent?.trim());

  it('renders every section', async () => {
    await render(full);
    expect(headings()).toEqual([
      'Summary',
      'Skills',
      'Experience',
      'Education',
      'Languages',
      'Not found in your CV',
    ]);
    for (const text of [
      'Sample Candidate',
      'sample@example.com',
      'Shipped it',
      'State University',
    ]) {
      expect(page.textContent).toContain(text);
    }
    expect(page.querySelector('.gaps')?.classList).toContain('no-print');
    expect(page.textContent).not.toContain('Sample output');
  });

  it('shows markup from the CV as text', async () => {
    await render(full);
    expect(page.textContent).toContain('Builds <b>services</b>.');
    expect(page.querySelector('b')).toBeNull();
  });

  it('hides empty sections', async () => {
    await render(empty);
    expect(headings()).toEqual([]);
    expect(page.querySelector('.sheet ul, .sheet h2, .gaps')).toBeNull();
  });

  it('labels mock output', async () => {
    await render(full, 'mock');
    expect(page.textContent).toContain('Sample output');
  });

  it('prints from the button', async () => {
    const print = vi.fn();
    vi.stubGlobal('print', print);
    await render(full);
    page.querySelector('button')!.click();
    expect(print).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
});
