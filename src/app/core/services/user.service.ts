import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { UpdatePasswordRequest, UserDTO } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/users`;

  getMyUserDetails(): Observable<ApiResponse<UserDTO>> {
    return this.http.get<ApiResponse<UserDTO>>(`${this.baseUrl}/me`);
  }

  getUserById(userId: number): Observable<ApiResponse<UserDTO>> {
    return this.http.get<ApiResponse<UserDTO>>(`${this.baseUrl}/by-id/${userId}`);
  }

  getAllUsers(): Observable<ApiResponse<UserDTO[]>> {
    return this.http.get<ApiResponse<UserDTO[]>>(`${this.baseUrl}/all`);
  }

  updatePassword(payload: UpdatePasswordRequest): Observable<ApiResponse<unknown>> {
    return this.http.put<ApiResponse<unknown>>(`${this.baseUrl}/update-password`, payload);
  }

  uploadProfilePicture(file: File): Observable<ApiResponse<unknown>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.put<ApiResponse<unknown>>(`${this.baseUrl}/profile-picture`, formData);
  }
}
