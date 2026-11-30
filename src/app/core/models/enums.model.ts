export type Specialization =
  | 'GENERAL_PRACTICE'
  | 'PEDIATRICS'
  | 'CARDIOLOGY'
  | 'DERMATOLOGY'
  | 'NEUROLOGY'
  | 'PSYCHIATRY'
  | 'DENTISTRY'
  | 'OPHTHALMOLOGY'
  | 'EMERGENCY_MEDICINE';

export type BloodGroup =
  | 'A_POSITIVE'
  | 'A_NEGATIVE'
  | 'B_POSITIVE'
  | 'B_NEGATIVE'
  | 'AB_POSITIVE'
  | 'AB_NEGATIVE'
  | 'O_POSITIVE'
  | 'O_NEGATIVE';

export type Genotype = 'AA' | 'AS' | 'SS' | 'AC';

export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export const ALL_SPECIALIZATIONS: Specialization[] = [
  'GENERAL_PRACTICE',
  'PEDIATRICS',
  'CARDIOLOGY',
  'DERMATOLOGY',
  'NEUROLOGY',
  'PSYCHIATRY',
  'DENTISTRY',
  'OPHTHALMOLOGY',
  'EMERGENCY_MEDICINE'
];

export const ALL_BLOOD_GROUPS: BloodGroup[] = [
  'A_POSITIVE',
  'A_NEGATIVE',
  'B_POSITIVE',
  'B_NEGATIVE',
  'AB_POSITIVE',
  'AB_NEGATIVE',
  'O_POSITIVE',
  'O_NEGATIVE'
];

export const ALL_GENOTYPES: Genotype[] = ['AA', 'AS', 'SS', 'AC'];

const BLOOD_GROUP_DISPLAY: Record<BloodGroup, string> = {
  A_POSITIVE: 'A+',
  A_NEGATIVE: 'A-',
  B_POSITIVE: 'B+',
  B_NEGATIVE: 'B-',
  AB_POSITIVE: 'AB+',
  AB_NEGATIVE: 'AB-',
  O_POSITIVE: 'O+',
  O_NEGATIVE: 'O-'
};

export function formatBloodGroup(value?: BloodGroup | string | null): string {
  if (!value) return 'Not set';
  return BLOOD_GROUP_DISPLAY[value as BloodGroup] ?? formatEnumLabel(value);
}

export function formatEnumLabel(value?: string | null): string {
  if (!value) return '—';
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
