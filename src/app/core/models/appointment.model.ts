import { AppointmentStatus } from './enums.model';
import { DoctorDTO } from './doctor.model';
import { PatientDTO } from './patient.model';

export interface AppointmentDTO {
  id?: number;
  doctorId: number;
  purposeOfConsultation?: string;
  initialSymptoms?: string;
  startTime: string; // ISO-8601 UTC Instant
  endTime?: string;
  meetingLink?: string;
  status?: AppointmentStatus;
  doctor?: DoctorDTO;
  patient?: PatientDTO;
}
