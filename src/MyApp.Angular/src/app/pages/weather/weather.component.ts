import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface WeatherForecast {
  date: string;
  temperatureC: number;
  temperatureF: number;
  summary: string | null;
}

@Component({
  standalone: true,
  imports: [DatePipe],
  template: `
    <h1>Weather</h1>
    <p>This component demonstrates showing data loaded from a backend API service.</p>

    @if (loading()) {
      <p><em>Loading...</em></p>
    } @else if (error()) {
      <p role="alert" class="text-danger">{{ error() }}</p>
    } @else {
      <table class="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Temp. (C)</th>
            <th>Temp. (F)</th>
            <th>Summary</th>
          </tr>
        </thead>
        <tbody>
          @for (forecast of forecasts(); track forecast.date) {
            <tr>
              <td>{{ forecast.date | date:'shortDate' }}</td>
              <td>{{ forecast.temperatureC }}</td>
              <td>{{ forecast.temperatureF }}</td>
              <td>{{ forecast.summary }}</td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
})
export class WeatherComponent implements OnInit {
  private readonly http = inject(HttpClient);

  readonly forecasts = signal<WeatherForecast[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.http.get<WeatherForecast[]>('/weatherforecast').subscribe({
      next: forecasts => {
        this.forecasts.set(forecasts);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load weather forecasts.');
        this.loading.set(false);
      },
    });
  }
}
