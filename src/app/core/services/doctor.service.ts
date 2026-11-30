import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { DoctorDTO } from '../models/doctor.model';
import { Specialization } from '../models/enums.model';

@Injectable({ providedIn: 'root' })
export class DoctorService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/doctors`;

  getAllDoctors(): Observable<ApiResponse<DoctorDTO[]>> {
    return this.http.get<ApiResponse<DoctorDTO[]>>(this.baseUrl);
  }

  getDoctorById(doctorId: number): Observable<ApiResponse<DoctorDTO>> {
    return this.http.get<ApiResponse<DoctorDTO>>(`${this.baseUrl}/${doctorId}`);
  }

  searchBySpecialization(specialization: Specialization): Observable<ApiResponse<DoctorDTO[]>> {
    const params = new HttpParams().set('specialization', specialization);
    return this.http.get<ApiResponse<DoctorDTO[]>>(`${this.baseUrl}/filter`, { params });
  }

  getSpecializations(): Observable<ApiResponse<Specialization[]>> {
    return this.http.get<ApiResponse<Specialization[]>>(`${this.baseUrl}/specializations`);
  }

  getMyProfile(): Observable<ApiResponse<DoctorDTO>> {
    return this.http.get<ApiResponse<DoctorDTO>>(`${this.baseUrl}/me`);
  }

  updateMyProfile(dto: DoctorDTO): Observable<ApiResponse<unknown>> {
    return this.http.put<ApiResponse<unknown>>(`${this.baseUrl}/me`, dto);
  }
}
