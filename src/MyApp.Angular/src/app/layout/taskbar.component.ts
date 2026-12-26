import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-taskbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <a class="brand" routerLink="/jobs">MyApp</a>
    <nav aria-label="Main">
      <a routerLink="/jobs" routerLinkActive="active" ariaCurrentWhenActive="page">Jobs</a>
      <a routerLink="/generate-cv" routerLinkActive="active" ariaCurrentWhenActive="page">Generate CV</a>
    </nav>
  `,
  styles: `
    :host,
    nav {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .brand {
      margin-right: 1rem;
      color: var(--app-text);
      font-family: Poppins, Arial, sans-serif;
      font-size: 1.35rem;
      font-weight: 600;
      text-decoration: none;
    }

    :host-context([data-bs-theme='dark']) .brand {
      color: #faf9f5;
    }

    .brand::before {
      content: '';
      display: inline-block;
      width: 0.55rem;
      height: 0.55rem;
      margin-right: 0.45rem;
      border-radius: 50%;
      background: var(--app-accent);
    }

    nav a {
      padding: 0.5rem 0.75rem;
      border-radius: 8px;
      color: var(--app-text);
      text-decoration: none;
      white-space: nowrap;
    }

    nav a.active,
    nav a:hover {
      background: var(--app-top-bar-active);
    }

    @media screen and (prefers-reduced-motion: no-preference) {
      nav a {
        transition: background-color 0.2s ease;
      }
    }
  `,
})
export class TaskbarComponent {}
