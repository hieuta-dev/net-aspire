import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <h1>Factory Pattern</h1>
    <p>Selects an Email or SMS notification implementation through a factory.</p>

    <form [formGroup]="form" (ngSubmit)="submit()">
      <div class="mb-3">
        <label class="form-label" for="factory-type">Notification type</label>
        <select id="factory-type" class="form-select" formControlName="type">
          <option value="Email">Email</option>
          <option value="Sms">SMS</option>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label" for="factory-message">Message</label>
        <textarea
          id="factory-message"
          class="form-control"
          rows="4"
          formControlName="message"
          placeholder="Enter a message">
        </textarea>
        @if (form.controls.message.touched && form.controls.message.invalid) {
          <div class="text-danger">Message is required.</div>
        }
      </div>
      <button class="btn btn-primary" type="submit" [disabled]="form.invalid || submitting()">
        {{ submitting() ? 'Sending...' : 'Notify with Factory' }}
      </button>
    </form>

    @if (result()) {
      <p class="mt-3 alert alert-success" role="status">{{ result() }}</p>
    }
    @if (error()) {
      <p class="mt-3 alert alert-danger" role="alert">{{ error() }}</p>
    }
  `,
})
export class FactoryComponent {
  private readonly http = inject(HttpClient);
  private readonly formBuilder = inject(FormBuilder);

  readonly submitting = signal(false);
  readonly result = signal('');
  readonly error = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    type: ['Email', Validators.required],
    message: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { type, message } = this.form.getRawValue();
    const params = new HttpParams()
      .set('type', type)
      .set('message', message);

    this.submitting.set(true);
    this.result.set('');
    this.error.set('');

    this.http.get('/patterns/factory', { params, responseType: 'text' }).subscribe({
      next: response => {
        this.result.set(response);
        this.submitting.set(false);
      },
      error: () => {
        this.error.set('Unable to run the factory notification.');
        this.submitting.set(false);
      },
    });
  }
}
