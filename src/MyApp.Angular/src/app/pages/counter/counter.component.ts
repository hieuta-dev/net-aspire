import { Component, signal } from '@angular/core';

@Component({
  standalone: true,
  template: `
    <h1>Counter</h1>
    <p role="status">Current count: {{ currentCount() }}</p>
    <button class="btn btn-primary" type="button" (click)="increment()">Click me</button>
  `,
})
export class CounterComponent {
  readonly currentCount = signal(0);

  increment(): void {
    this.currentCount.update(value => value + 1);
  }
}
