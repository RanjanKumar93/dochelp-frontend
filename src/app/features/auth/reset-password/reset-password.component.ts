import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { extractErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <div class="card auth-card">
        <h1 style="margin-bottom: 0.25rem; font-size: 1.5rem;">Reset Password</h1>
        <p style="margin: 0 0 1.4rem; color: var(--text-secondary); font-size: 0.92rem;">
          Enter the reset code from your email along with your new password.
        </p>

        @if (errorMessage(); as err) {
          <div class="alert alert-error">{{ err }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="code">Reset Code</label>
            <input id="code" type="text" class="form-control" formControlName="code" placeholder="Paste code from email" />
            @if (form.controls.code.touched && form.controls.code.invalid) {
              <div class="form-error">Reset code is required.</div>
            }
          </div>

          <div class="form-group">
            <label for="newPassword">New Password</label>
            <input id="newPassword" type="password" class="form-control" formControlName="newPassword" placeholder="At least 6 characters" />
            @if (form.controls.newPassword.touched && form.controls.newPassword.invalid) {
              <div class="form-error">New password must be at least 6 characters.</div>
            }
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirm New Password</label>
            <input id="confirmPassword" type="password" class="form-control" formControlName="confirmPassword" placeholder="Re-enter new password" />
          </div>

          <button type="submit" class="btn btn-primary btn-block" [disabled]="submitting()">
            {{ submitting() ? 'Updating password...' : 'Update Password' }}
          </button>
        </form>

        <p style="text-align: center; margin: 1.25rem 0 0; font-size: 0.9rem;">
          <a routerLink="/login" style="font-weight: 600;">&larr; Back to Sign In</a>
        </p>
      </div>
    </div>
  `
})
export class ResetPasswordComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    code: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  });

  ngOnInit(): void {
    const code = this.route.snapshot.queryParamMap.get('code');
    if (code) {
      this.form.controls.code.setValue(code);
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { code, newPassword, confirmPassword } = this.form.getRawValue();
    if (newPassword !== confirmPassword) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.auth.resetPassword({ code: code.trim(), newPassword }).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.toast.success(res.message || 'Password updated! You can now sign in.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(extractErrorMessage(err, 'Invalid or expired reset code.'));
      }
    });
  }
}
