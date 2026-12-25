import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;

  // index.html applies a saved dark theme before the app starts.
  readonly theme = signal<Theme>(
    this.root.getAttribute('data-bs-theme') === 'dark' ? 'dark' : 'light',
  );

  toggle(): void {
    const theme: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(theme);
    this.root.setAttribute('data-bs-theme', theme);

    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Storage can be blocked; the choice then lasts until reload.
    }
  }
}
