import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { PatientService } from '../../core/services/patient.service';
import { DoctorService } from '../../core/services/doctor.service';
import { ToastService } from '../../core/services/toast.service';
import {
  ALL_BLOOD_GROUPS,
  ALL_GENOTYPES,
  ALL_SPECIALIZATIONS,
  BloodGroup,
  Genotype,
  Specialization,
  formatBloodGroup,
  formatEnumLabel
} from '../../core/models/enums.model';
import { extractErrorMessage, getInitials, resolveMediaUrl } from '../../core/utils/http-error.util';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly patientService = inject(PatientService);
  private readonly doctorService = inject(DoctorService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);

  readonly bloodGroups = signal<BloodGroup[]>(ALL_BLOOD_GROUPS);
  readonly genotypes = signal<Genotype[]>(ALL_GENOTYPES);
  readonly specializations = signal<Specialization[]>(ALL_SPECIALIZATIONS);

  readonly uploadingAvatar = signal(false);
  readonly updatingPassword = signal(false);
  readonly savingPatient = signal(false);
  readonly savingDoctor = signal(false);

  readonly formatLabel = formatEnumLabel;
  readonly formatBloodGroup = formatBloodGroup;
  readonly getInitials = getInitials;
  readonly resolveMediaUrl = resolveMediaUrl;

  readonly passwordForm = this.fb.nonNullable.group({
    oldPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  });

  readonly patientForm = this.fb.nonNullable.group({
    firstName: [''],
    lastName: [''],
    dateOfBirth: [''],
    phone: [''],
    bloodGroup: ['' as BloodGroup | ''],
    genotype: ['' as Genotype | ''],
    knownAllergies: ['']
  });

  readonly doctorForm = this.fb.nonNullable.group({
    firstName: [''],
    lastName: [''],
    specialization: ['GENERAL_PRACTICE' as Specialization],
    licenseNumber: ['']
  });

  ngOnInit(): void {
    this.auth.refreshCurrentUser().subscribe();

    if (this.auth.isPatient()) {
      this.loadPatientData();
    }
    if (this.auth.isDoctor()) {
      this.loadDoctorData();
    }
  }

  private loadPatientData(): void {
    this.patientService.getBloodGroups().subscribe({
      next: (res) => {
        if (res.data?.length) this.bloodGroups.set(res.data);
      },
      error: () => {}
    });

    this.patientService.getGenotypes().subscribe({
      next: (res) => {
        if (res.data?.length) this.genotypes.set(res.data);
      },
      error: () => {}
    });

    this.patientService.getMyProfile().subscribe({
      next: (res) => {
        const p = res.data;
        if (p) {
          this.patientForm.patchValue({
            firstName: p.firstName ?? '',
            lastName: p.lastName ?? '',
            dateOfBirth: p.dateOfBirth ?? '',
            phone: p.phone ?? '',
            bloodGroup: p.bloodGroup ?? '',
            genotype: p.genotype ?? '',
            knownAllergies: p.knownAllergies ?? ''
          });
        }
      },
      error: (err) => this.toast.error(extractErrorMessage(err, 'Could not load patient profile.'))
    });
  }

  private loadDoctorData(): void {
    this.doctorService.getSpecializations().subscribe({
      next: (res) => {
        if (res.data?.length) this.specializations.set(res.data);
      },
      error: () => {}
    });

    this.doctorService.getMyProfile().subscribe({
      next: (res) => {
        const d = res.data;
        if (d) {
          this.doctorForm.patchValue({
            firstName: d.firstName ?? '',
            lastName: d.lastName ?? '',
            specialization: d.specialization ?? 'GENERAL_PRACTICE',
            licenseNumber: d.licenseNumber ?? ''
          });
        }
      },
      error: (err) => this.toast.error(extractErrorMessage(err, 'Could not load doctor profile.'))
    });
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      this.toast.error('Image must be smaller than 5 MB.');
      return;
    }

    this.uploadingAvatar.set(true);
    this.userService.uploadProfilePicture(file).subscribe({
      next: (res) => {
        this.uploadingAvatar.set(false);
        this.toast.success(res.message || 'Profile picture updated.');
        this.auth.refreshCurrentUser().subscribe();
        input.value = '';
      },
      error: (err) => {
        this.uploadingAvatar.set(false);
        this.toast.error(extractErrorMessage(err, 'Failed to upload profile picture.'));
      }
    });
  }

  onUpdatePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const { oldPassword, newPassword, confirmPassword } = this.passwordForm.getRawValue();
    if (newPassword !== confirmPassword) {
      this.toast.error('New password and confirmation do not match.');
      return;
    }

    this.updatingPassword.set(true);
    this.userService.updatePassword({ oldPassword, newPassword }).subscribe({
      next: (res) => {
        this.updatingPassword.set(false);
        this.toast.success(res.message || 'Password updated successfully.');
        this.passwordForm.reset();
      },
      error: (err) => {
        this.updatingPassword.set(false);
        this.toast.error(extractErrorMessage(err, 'Could not update password.'));
      }
    });
  }

  onSavePatientProfile(): void {
    const raw = this.patientForm.getRawValue();
    this.savingPatient.set(true);

    this.patientService
      .updateMyProfile({
        firstName: raw.firstName.trim() || undefined,
        lastName: raw.lastName.trim() || undefined,
        dateOfBirth: raw.dateOfBirth || undefined,
        phone: raw.phone.trim() || undefined,
        bloodGroup: raw.bloodGroup || undefined,
        genotype: raw.genotype || undefined,
        knownAllergies: raw.knownAllergies.trim() || undefined
      })
      .subscribe({
        next: (res) => {
          this.savingPatient.set(false);
          this.toast.success(res.message || 'Patient medical profile updated.');
        },
        error: (err) => {
          this.savingPatient.set(false);
          this.toast.error(extractErrorMessage(err, 'Failed to update patient profile.'));
        }
      });
  }

  onSaveDoctorProfile(): void {
    const raw = this.doctorForm.getRawValue();
    this.savingDoctor.set(true);

    this.doctorService
      .updateMyProfile({
        firstName: raw.firstName.trim() || undefined,
        lastName: raw.lastName.trim() || undefined,
        specialization: raw.specialization,
        licenseNumber: raw.licenseNumber.trim() || undefined
      })
      .subscribe({
        next: (res) => {
          this.savingDoctor.set(false);
          this.toast.success(res.message || 'Doctor profile updated.');
        },
        error: (err) => {
          this.savingDoctor.set(false);
          this.toast.error(extractErrorMessage(err, 'Failed to update doctor profile.'));
        }
      });
  }
}
