import { BloodGroup, Genotype } from './enums.model';
import { UserDTO } from './auth.model';

export interface PatientDTO {
  id?: number;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string; // YYYY-MM-DD (Java LocalDate)
  phone?: string;
  knownAllergies?: string;
  bloodGroup?: BloodGroup;
  genotype?: Genotype;
  user?: UserDTO;
}
