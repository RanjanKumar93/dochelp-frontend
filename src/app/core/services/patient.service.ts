import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { PatientDTO } from '../models/patient.model';
import { BloodGroup, Genotype } from '../models/enums.model';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/patients`;

  getMyProfile(): Observable<ApiResponse<PatientDTO>> {
    return this.http.get<ApiResponse<PatientDTO>>(`${this.baseUrl}/me`);
  }

  updateMyProfile(dto: PatientDTO): Observable<ApiResponse<unknown>> {
    return this.http.put<ApiResponse<unknown>>(`${this.baseUrl}/me`, dto);
  }

  getPatientById(patientId: number): Observable<ApiResponse<PatientDTO>> {
    return this.http.get<ApiResponse<PatientDTO>>(`${this.baseUrl}/${patientId}`);
  }

  getBloodGroups(): Observable<ApiResponse<BloodGroup[]>> {
    return this.http.get<ApiResponse<BloodGroup[]>>(`${this.baseUrl}/bloodgroup`);
  }

  getGenotypes(): Observable<ApiResponse<Genotype[]>> {
    return this.http.get<ApiResponse<Genotype[]>>(`${this.baseUrl}/genotype`);
  }
}
