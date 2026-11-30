import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { AppointmentDTO } from '../models/appointment.model';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/appointments`;

  bookAppointment(dto: AppointmentDTO): Observable<ApiResponse<AppointmentDTO>> {
    return this.http.post<ApiResponse<AppointmentDTO>>(this.baseUrl, dto);
  }

  getMyAppointments(): Observable<ApiResponse<AppointmentDTO[]>> {
    return this.http.get<ApiResponse<AppointmentDTO[]>>(this.baseUrl);
  }

  cancelAppointment(appointmentId: number): Observable<ApiResponse<unknown>> {
    return this.http.put<ApiResponse<unknown>>(`${this.baseUrl}/cancel/${appointmentId}`, {});
  }

  completeAppointment(appointmentId: number): Observable<ApiResponse<unknown>> {
    return this.http.put<ApiResponse<unknown>>(`${this.baseUrl}/complete/${appointmentId}`, {});
  }
}
