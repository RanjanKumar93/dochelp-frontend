export interface ConsultationDTO {
  id?: number;
  appointmentId: number;
  consultationDate?: string; // ISO-8601 Instant
  subjectiveNotes?: string;
  objectiveFindings?: string;
  assessment?: string;
  plan?: string;
}
