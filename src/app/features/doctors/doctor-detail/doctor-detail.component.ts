import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DoctorService } from '../../../core/services/doctor.service';
import { AppointmentService } from '../../../core/services/appointment.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { DoctorDTO } from '../../../core/models/doctor.model';
import { formatEnumLabel } from '../../../core/models/enums.model';
import { extractErrorMessage, getInitials, resolveMediaUrl } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-doctor-detail',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './doctor-detail.component.html',
  styleUrl: './doctor-detail.component.scss'
})
export class DoctorDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly doctorService = inject(DoctorService);
  private readonly appointmentService = inject(AppointmentService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);

  readonly doctor = signal<DoctorDTO | null>(null);
  readonly loading = signal(true);
  readonly booking = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly bookingError = signal<string | null>(null);

  readonly minDateTime = this.computeMinDateTime();
  readonly formatLabel = formatEnumLabel;
  readonly getInitials = getInitials;
  readonly resolveMediaUrl = resolveMediaUrl;

  readonly form = this.fb.nonNullable.group({
    startTimeLocal: ['', [Validators.required]],
    purposeOfConsultation: ['', [Validators.required]],
    initialSymptoms: ['']
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id || Number.isNaN(id)) {
      this.errorMessage.set('Invalid doctor ID.');
      this.loading.set(false);
      return;
    }

    this.doctorService.getDoctorById(id).subscribe({
      next: (res) => {
        this.doctor.set(res.data ?? null);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(extractErrorMessage(err, 'Doctor not found.'));
        this.loading.set(false);
      }
    });
  }

  doctorName(doc: DoctorDTO): string {
    const combined = [doc.firstName, doc.lastName].filter(Boolean).join(' ').trim();
    return combined || doc.user?.name || `Doctor #${doc.id}`;
  }

  onBook(): void {
    const doc = this.doctor();
    if (!doc?.id) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { startTimeLocal, purposeOfConsultation, initialSymptoms } = this.form.getRawValue();
    const chosenDate = new Date(startTimeLocal);
    if (Number.isNaN(chosenDate.getTime()) || chosenDate.getTime() <= Date.now()) {
      this.bookingError.set('Please select a future date and time.');
      return;
    }

    this.booking.set(true);
    this.bookingError.set(null);

    this.appointmentService
      .bookAppointment({
        doctorId: doc.id,
        startTime: chosenDate.toISOString(),
        purposeOfConsultation: purposeOfConsultation.trim(),
        initialSymptoms: initialSymptoms.trim() || undefined
      })
      .subscribe({
        next: (res) => {
          this.booking.set(false);
          this.toast.success(res.message || 'Appointment booked successfully!');
          this.router.navigate(['/appointments']);
        },
        error: (err) => {
          this.booking.set(false);
          this.bookingError.set(extractErrorMessage(err, 'Could not book appointment.'));
        }
      });
  }

  private computeMinDateTime(): string {
    const d = new Date(Date.now() + 10 * 60 * 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}
