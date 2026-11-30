import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { DoctorService } from '../../../core/services/doctor.service';
import { ToastService } from '../../../core/services/toast.service';
import { ALL_SPECIALIZATIONS, Specialization, formatEnumLabel } from '../../../core/models/enums.model';
import { RegistrationRequest } from '../../../core/models/auth.model';
import { extractErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly doctorService = inject(DoctorService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly accountType = signal<'PATIENT' | 'DOCTOR'>('PATIENT');
  readonly specializations = signal<Specialization[]>(ALL_SPECIALIZATIONS);
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly formatLabel = formatEnumLabel;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    specialization: ['GENERAL_PRACTICE' as Specialization],
    licenseNumber: ['']
  });

  ngOnInit(): void {
    this.doctorService.getSpecializations().subscribe({
      next: (res) => {
        if (res.data?.length) {
          this.specializations.set(res.data);
        }
      },
      error: () => {
        // Fallback enum list already loaded
      }
    });
  }

  selectType(type: 'PATIENT' | 'DOCTOR'): void {
    this.accountType.set(type);
    const licenseCtrl = this.form.controls.licenseNumber;
    if (type === 'DOCTOR') {
      licenseCtrl.setValidators([Validators.required]);
    } else {
      licenseCtrl.clearValidators();
    }
    licenseCtrl.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload: RegistrationRequest = {
      name: raw.name.trim(),
      email: raw.email.trim(),
      password: raw.password,
      roles: [this.accountType()]
    };

    if (this.accountType() === 'DOCTOR') {
      payload.specialization = raw.specialization;
      payload.licenseNumber = raw.licenseNumber.trim();
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.auth.register(payload).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.toast.success(res.message || 'Account created! Please sign in.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(extractErrorMessage(err, 'Registration failed.'));
      }
    });
  }

  loginWithGoogle(): void {
    this.auth.loginWithGoogle();
  }
}
