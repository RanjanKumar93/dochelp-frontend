import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { ConsultationDTO } from '../models/consultation.model';

@Injectable({ providedIn: 'root' })
export class ConsultationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/consultations`;

  createConsultation(dto: ConsultationDTO): Observable<ApiResponse<ConsultationDTO>> {
    return this.http.post<ApiResponse<ConsultationDTO>>(this.baseUrl, dto);
  }

  getByAppointmentId(appointmentId: number): Observable<ApiResponse<ConsultationDTO>> {
    return this.http.get<ApiResponse<ConsultationDTO>>(`${this.baseUrl}/appointment/${appointmentId}`);
  }

  getHistory(patientId?: number): Observable<ApiResponse<ConsultationDTO[]>> {
    let params = new HttpParams();
    if (patientId !== undefined && patientId !== null) {
      params = params.set('patientId', String(patientId));
    }
    return this.http.get<ApiResponse<ConsultationDTO[]>>(`${this.baseUrl}/history`, { params });
  }
}
