import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  LoginRequest,
  LoginResponse,
  RegistrationRequest,
  ResetPasswordRequest,
  UserDTO
} from '../models/auth.model';

const TOKEN_KEY = 'dochelp_token';
const ROLES_KEY = 'dochelp_roles';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly authUrl = `${environment.apiBaseUrl}/api/auth`;
  private readonly usersUrl = `${environment.apiBaseUrl}/api/users`;

  private readonly _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private readonly _roles = signal<string[]>(this.readStoredRoles());
  private readonly _currentUser = signal<UserDTO | null>(null);

  readonly token = this._token.asReadonly();
  readonly roles = this._roles.asReadonly();
  readonly currentUser = this._currentUser.asReadonly();

  readonly isAuthenticated = computed(() => Boolean(this._token()));
  readonly isPatient = computed(() => this._roles().includes('PATIENT'));
  readonly isDoctor = computed(() => this._roles().includes('DOCTOR'));
  readonly isAdmin = computed(() => this._roles().includes('ADMIN'));

  private readStoredRoles(): string[] {
    try {
      const raw = localStorage.getItem(ROLES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map((r) => String(r).toUpperCase()) : [];
    } catch {
      return [];
    }
  }

  initializeSession(): void {
    if (this._token() && !this._currentUser()) {
      this.refreshCurrentUser().subscribe({
        error: () => {
          // Handled by interceptor if 401
        }
      });
    }
  }

  login(payload: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.authUrl}/login`, payload).pipe(
      tap((res) => {
        if (res.data?.token) {
          this.persistSession(res.data.token, res.data.roles ?? []);
          this.refreshCurrentUser().subscribe();
        }
      })
    );
  }

  register(payload: RegistrationRequest): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.authUrl}/register`, payload);
  }

  forgotPassword(email: string): Observable<ApiResponse<unknown>> {
    const body: ResetPasswordRequest = { email };
    return this.http.post<ApiResponse<unknown>>(`${this.authUrl}/forgot-password`, body);
  }

  resetPassword(payload: ResetPasswordRequest): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${this.authUrl}/reset-password`, payload);
  }

  loginWithGoogle(): void {
    window.location.href = environment.googleAuthUrl;
  }

  handleOAuthCallback(token: string, rolesCsv?: string | null): void {
    const parsedRoles = (rolesCsv ?? '')
      .split(',')
      .map((r) => r.trim().toUpperCase())
      .filter(Boolean);
    this.persistSession(token, parsedRoles);
    this.refreshCurrentUser().subscribe();
  }

  refreshCurrentUser(): Observable<ApiResponse<UserDTO>> {
    return this.http.get<ApiResponse<UserDTO>>(`${this.usersUrl}/me`).pipe(
      tap((res) => {
        if (res.data) {
          this._currentUser.set(res.data);
          if (res.data.roles?.length) {
            const roleNames = res.data.roles.map((r) => r.name.toUpperCase());
            this._roles.set(roleNames);
            localStorage.setItem(ROLES_KEY, JSON.stringify(roleNames));
          }
        }
      })
    );
  }

  hasAnyRole(allowedRoles: string[]): boolean {
    const current = this._roles();
    return allowedRoles.some((role) => current.includes(role.toUpperCase()));
  }

  logout(redirectToLogin = true): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLES_KEY);
    this._token.set(null);
    this._roles.set([]);
    this._currentUser.set(null);
    if (redirectToLogin) {
      this.router.navigate(['/login']);
    }
  }

  private persistSession(token: string, roles: string[]): void {
    const normalized = roles.map((r) => r.toUpperCase());
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(ROLES_KEY, JSON.stringify(normalized));
    this._token.set(token);
    this._roles.set(normalized);
  }
}
