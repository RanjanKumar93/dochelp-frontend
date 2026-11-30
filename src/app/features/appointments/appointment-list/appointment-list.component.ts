import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AppointmentService } from '../../../core/services/appointment.service';
import { ConsultationService } from '../../../core/services/consultation.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { AppointmentDTO } from '../../../core/models/appointment.model';
import { ConsultationDTO } from '../../../core/models/consultation.model';
import { AppointmentStatus, formatBloodGroup, formatEnumLabel } from '../../../core/models/enums.model';
import { extractErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-appointment-list',
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './appointment-list.component.html',
  styleUrl: './appointment-list.component.scss'
})
export class AppointmentListComponent implements OnInit {
  private readonly appointmentService = inject(AppointmentService);
  private readonly consultationService = inject(ConsultationService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  readonly auth = inject(AuthService);

  readonly appointments = signal<AppointmentDTO[]>([]);
  readonly statusTabs: readonly ('ALL' | AppointmentStatus)[] = ['ALL', 'SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];
  readonly statusFilter = signal<'ALL' | AppointmentStatus>('ALL');
  readonly loading = signal(true);
  readonly busyAppointmentId = signal<number | null>(null);
  readonly errorMessage = signal<string | null>(null);

  // View Consultation Modal
  readonly viewingConsultation = signal<ConsultationDTO | null>(null);
  readonly viewingLoading = signal(false);
  readonly viewingModalOpen = signal(false);
  readonly viewingError = signal<string | null>(null);

  // Create Consultation Modal (DOCTOR only)
  readonly writingForAppointment = signal<AppointmentDTO | null>(null);
  readonly savingNotes = signal(false);
  readonly notesError = signal<string | null>(null);

  readonly notesForm = this.fb.nonNullable.group({
    subjectiveNotes: ['', [Validators.required]],
    objectiveFindings: [''],
    assessment: ['', [Validators.required]],
    plan: ['', [Validators.required]]
  });

  readonly filteredAppointments = computed(() => {
    const filter = this.statusFilter();
    const list = this.appointments();
    if (filter === 'ALL') return list;
    return list.filter((a) => a.status === filter);
  });

  readonly formatLabel = formatEnumLabel;
  readonly formatBloodGroup = formatBloodGroup;

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.appointmentService.getMyAppointments().subscribe({
      next: (res) => {
        const sorted = [...(res.data ?? [])].sort(
          (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
        );
        this.appointments.set(sorted);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(extractErrorMessage(err, 'Failed to load appointments.'));
        this.loading.set(false);
      }
    });
  }

  cancelAppointment(appt: AppointmentDTO): void {
    if (!appt.id) return;
    if (!confirm('Are you sure you want to cancel this appointment?')) return;

    this.busyAppointmentId.set(appt.id);
    this.appointmentService.cancelAppointment(appt.id).subscribe({
      next: (res) => {
        this.busyAppointmentId.set(null);
        this.toast.success(res.message || 'Appointment cancelled.');
        this.loadAppointments();
      },
      error: (err) => {
        this.busyAppointmentId.set(null);
        this.toast.error(extractErrorMessage(err, 'Could not cancel appointment.'));
      }
    });
  }

  completeAppointment(appt: AppointmentDTO): void {
    if (!appt.id) return;
    this.busyAppointmentId.set(appt.id);
    this.appointmentService.completeAppointment(appt.id).subscribe({
      next: (res) => {
        this.busyAppointmentId.set(null);
        this.toast.success(res.message || 'Appointment marked as completed.');
        this.loadAppointments();
      },
      error: (err) => {
        this.busyAppointmentId.set(null);
        this.toast.error(extractErrorMessage(err, 'Could not complete appointment.'));
      }
    });
  }

  openViewConsultation(appt: AppointmentDTO): void {
    if (!appt.id) return;
    this.viewingModalOpen.set(true);
    this.viewingLoading.set(true);
    this.viewingConsultation.set(null);
    this.viewingError.set(null);

    this.consultationService.getByAppointmentId(appt.id).subscribe({
      next: (res) => {
        this.viewingConsultation.set(res.data ?? null);
        this.viewingLoading.set(false);
      },
      error: (err) => {
        this.viewingError.set(extractErrorMessage(err, 'No consultation notes found for this appointment yet.'));
        this.viewingLoading.set(false);
      }
    });
  }

  closeViewModal(): void {
    this.viewingModalOpen.set(false);
  }

  openWriteNotes(appt: AppointmentDTO): void {
    this.writingForAppointment.set(appt);
    this.notesError.set(null);
    this.notesForm.reset({
      subjectiveNotes: '',
      objectiveFindings: '',
      assessment: '',
      plan: ''
    });
  }

  closeWriteModal(): void {
    this.writingForAppointment.set(null);
  }

  submitConsultationNotes(): void {
    const appt = this.writingForAppointment();
    if (!appt?.id) return;

    if (this.notesForm.invalid) {
      this.notesForm.markAllAsTouched();
      return;
    }

    const raw = this.notesForm.getRawValue();
    this.savingNotes.set(true);
    this.notesError.set(null);

    this.consultationService
      .createConsultation({
        appointmentId: appt.id,
        subjectiveNotes: raw.subjectiveNotes.trim(),
        objectiveFindings: raw.objectiveFindings.trim(),
        assessment: raw.assessment.trim(),
        plan: raw.plan.trim()
      })
      .subscribe({
        next: (res) => {
          this.savingNotes.set(false);
          this.toast.success(res.message || 'SOAP consultation notes saved.');
          this.closeWriteModal();
          this.loadAppointments();
        },
        error: (err) => {
          this.savingNotes.set(false);
          this.notesError.set(extractErrorMessage(err, 'Could not save consultation notes.'));
        }
      });
  }

  statusBadgeClass(status?: AppointmentStatus): string {
    return `badge badge-${(status ?? 'SCHEDULED').toLowerCase()}`;
  }

  counterpartyName(appt: AppointmentDTO): string {
    if (this.auth.isDoctor()) {
      const p = appt.patient;
      const combined = [p?.firstName, p?.lastName].filter(Boolean).join(' ').trim();
      return combined || p?.user?.name || `Patient #${p?.id ?? ''}`;
    }
    const d = appt.doctor;
    const combined = [d?.firstName, d?.lastName].filter(Boolean).join(' ').trim();
    return `Dr. ${combined || d?.user?.name || `#${appt.doctorId}`}`;
  }
}
