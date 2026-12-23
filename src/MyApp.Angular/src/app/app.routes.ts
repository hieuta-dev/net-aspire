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
  { path: '**', redirectTo: '' },
];
