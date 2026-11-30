import { Specialization } from './enums.model';

export interface Role {
  id?: number;
  name: string;
}

export interface UserDTO {
  id: number;
  name: string;
  email: string;
  profilePictureUrl?: string;
  roles?: Role[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  roles: string[];
}

export interface RegistrationRequest {
  name: string;
  email: string;
  password: string;
  specialization?: Specialization;
  licenseNumber?: string;
  roles?: string[];
}

export interface ResetPasswordRequest {
  email?: string;
  code?: string;
  newPassword?: string;
}

export interface UpdatePasswordRequest {
  oldPassword: string;
  newPassword: string;
}
