import { Component, inject } from '@angular/core';
import { ThemeService } from '../theme.service';

@Component({
  selector: 'app-top-actions',
  template: `
    <button type="button" class="theme-toggle" (click)="theme.toggle()">
      {{ theme.theme() === 'dark' ? 'Light mode' : 'Dark mode' }}
    </button>
    <a href="https://learn.microsoft.com/aspnet/core/" target="_blank" rel="noopener noreferrer">About</a>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-left: auto;
    }

    .theme-toggle {
      padding: 0.25rem 0.75rem;
      border: 1px solid var(--app-muted);
      border-radius: 999px;
      background: transparent;
      color: var(--app-text);
      font-size: 0.875rem;
    }

    a {
      color: var(--app-text);
    }
  `,
})
export class TopActionsComponent {
  protected readonly theme = inject(ThemeService);
}
