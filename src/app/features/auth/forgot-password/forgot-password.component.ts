import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { extractErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <div class="card auth-card">
        <h1 style="margin-bottom: 0.25rem; font-size: 1.5rem;">Forgot Password</h1>
        <p style="margin: 0 0 1.4rem; color: var(--text-secondary); font-size: 0.92rem;">
          Enter your registered email and we will send you a password reset code.
        </p>

        @if (errorMessage(); as err) {
          <div class="alert alert-error">{{ err }}</div>
        }

        @if (successMessage(); as msg) {
          <div class="alert alert-success">{{ msg }}</div>
          <a routerLink="/reset-password" class="btn btn-primary btn-block">Enter Reset Code</a>
        } @else {
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label for="email">Email Address</label>
              <input id="email" type="email" class="form-control" formControlName="email" placeholder="you@example.com" />
              @if (form.controls.email.touched && form.controls.email.invalid) {
                <div class="form-error">Please enter a valid email address.</div>
              }
            </div>

            <button type="submit" class="btn btn-primary btn-block" [disabled]="submitting()">
              {{ submitting() ? 'Sending reset link...' : 'Send Reset Code' }}
            </button>
          </form>
        }

        <p style="text-align: center; margin: 1.25rem 0 0; font-size: 0.9rem;">
          <a routerLink="/login" style="font-weight: 600;">&larr; Back to Sign In</a>
        </p>
      </div>
    </div>
  `
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.auth.forgotPassword(this.form.controls.email.value.trim()).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.successMessage.set(res.message || 'Reset instructions sent! Check your email for the code.');
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(extractErrorMessage(err, 'Could not process password reset request.'));
      }
    });
  }
}
