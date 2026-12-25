import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const root = document.documentElement;

  beforeEach(() => {
    root.removeAttribute('data-bs-theme');
    localStorage.clear();
  });

  afterAll(() => root.removeAttribute('data-bs-theme'));

  it('is light by default', () => {
    expect(TestBed.inject(ThemeService).theme()).toBe('light');
  });

  it('reads a theme already set on the document', () => {
    root.setAttribute('data-bs-theme', 'dark');

    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
  });

  it('toggles and saves the choice', () => {
    const service = TestBed.inject(ThemeService);

    service.toggle();
    expect(service.theme()).toBe('dark');
    expect(root.getAttribute('data-bs-theme')).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');

    service.toggle();
    expect(root.getAttribute('data-bs-theme')).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
  });
});
