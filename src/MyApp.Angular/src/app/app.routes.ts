import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
  },
  {
    path: 'counter',
    loadComponent: () => import('./pages/counter/counter.component').then(m => m.CounterComponent),
  },
  {
    path: 'weather',
    loadComponent: () => import('./pages/weather/weather.component').then(m => m.WeatherComponent),
  },
  {
    path: 'notification',
    loadComponent: () =>
      import('./pages/notification/notification.component').then(m => m.NotificationComponent),
  },
  {
    path: 'patterns/decorator',
    loadComponent: () =>
      import('./pages/decorator/decorator.component').then(m => m.DecoratorComponent),
  },
  {
    path: 'patterns/factory',
    loadComponent: () =>
      import('./pages/factory/factory.component').then(m => m.FactoryComponent),
  },
  {
    path: 'jobs',
    loadComponent: () => import('./pages/jobs/jobs.component').then(m => m.JobsComponent),
  },
  {
    path: 'generate-cv',
    loadComponent: () =>
      import('./pages/generate-cv/generate-cv.component').then(m => m.GenerateCvComponent),
  },
  { path: '**', redirectTo: '' },
];
