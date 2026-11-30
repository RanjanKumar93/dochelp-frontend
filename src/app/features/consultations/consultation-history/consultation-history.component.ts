import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConsultationService } from '../../../core/services/consultation.service';
import { AppointmentService } from '../../../core/services/appointment.service';
import { AuthService } from '../../../core/services/auth.service';
import { ConsultationDTO } from '../../../core/models/consultation.model';
import { PatientDTO } from '../../../core/models/patient.model';
import { extractErrorMessage } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-consultation-history',
  imports: [DatePipe, FormsModule],
  templateUrl: './consultation-history.component.html',
  styleUrl: './consultation-history.component.scss'
})
export class ConsultationHistoryComponent implements OnInit {
  private readonly consultationService = inject(ConsultationService);
  private readonly appointmentService = inject(AppointmentService);
  readonly auth = inject(AuthService);

  readonly consultations = signal<ConsultationDTO[]>([]);
  readonly knownPatients = signal<PatientDTO[]>([]);
  readonly selectedPatientId = signal<string>('');
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    if (this.auth.isPatient()) {
      this.fetchHistory();
    } else if (this.auth.isDoctor()) {
      this.loadPatientsFromAppointments();
    }
  }

  loadPatientsFromAppointments(): void {
    this.appointmentService.getMyAppointments().subscribe({
      next: (res) => {
        const map = new Map<number, PatientDTO>();
        for (const appt of res.data ?? []) {
          if (appt.patient?.id && !map.has(appt.patient.id)) {
            map.set(appt.patient.id, appt.patient);
          }
        }
        const list = Array.from(map.values());
        this.knownPatients.set(list);
        if (list.length > 0 && list[0].id) {
          this.selectedPatientId.set(String(list[0].id));
          this.fetchHistory(list[0].id);
        }
      },
      error: () => {}
    });
  }

  onSearchPatientHistory(): void {
    const id = Number(this.selectedPatientId());
    if (!id || Number.isNaN(id)) {
      this.errorMessage.set('Please enter a valid Patient ID.');
      return;
    }
    this.fetchHistory(id);
  }

  fetchHistory(patientId?: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.consultationService.getHistory(patientId).subscribe({
      next: (res) => {
        this.consultations.set(res.data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        this.consultations.set([]);
        this.errorMessage.set(extractErrorMessage(err, 'Could not load consultation history.'));
        this.loading.set(false);
      }
    });
  }

  patientLabel(p: PatientDTO): string {
    const name = [p.firstName, p.lastName].filter(Boolean).join(' ').trim() || p.user?.name || `Patient #${p.id}`;
    return `${name} (ID: ${p.id})`;
  }
}
