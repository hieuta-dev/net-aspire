import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <h1>Notification</h1>

    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <div class="mb-3">
        <label class="form-label" for="notification-type">Notification type</label>
        <select id="notification-type" class="form-select" formControlName="type">
          <option value="Email">Email</option>
          <option value="Sms">SMS</option>
        </select>
      </div>

      <div class="mb-3">
        <label class="form-label" for="notification-message">Message</label>
        <textarea
          id="notification-message"
          class="form-control"
          rows="4"
          formControlName="message"
          placeholder="Enter a notification message">
        </textarea>
        @if (form.controls.message.touched && form.controls.message.hasError('required')) {
          <div class="text-danger">Message is required.</div>
        }
      </div>

      <button class="btn btn-primary" type="submit" [disabled]="form.invalid || submitting()">
        {{ submitting() ? 'Sending...' : 'Notify' }}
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
export class NotificationComponent {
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

    this.http
      .get('/notify', { params, responseType: 'text' })
      .subscribe({
        next: response => {
          this.result.set(response);
          this.submitting.set(false);
        },
        error: () => {
          this.error.set('Unable to send the notification.');
          this.submitting.set(false);
        },
      });
  }
}