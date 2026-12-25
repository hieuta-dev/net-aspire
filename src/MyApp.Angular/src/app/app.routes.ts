import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'jobs' },
  {
    path: 'jobs',
    loadComponent: () => import('./pages/jobs/jobs.component').then(m => m.JobsComponent),
  },
  {
    path: 'generate-cv',
    loadComponent: () =>
      import('./pages/generate-cv/generate-cv.component').then(m => m.GenerateCvComponent),
  },
  { path: '**', redirectTo: 'jobs' },
];
