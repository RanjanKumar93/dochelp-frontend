import { Specialization } from './enums.model';
import { UserDTO } from './auth.model';

export interface DoctorDTO {
  id?: number;
  firstName?: string;
  lastName?: string;
  specialization?: Specialization;
  licenseNumber?: string;
  user?: UserDTO;
}
