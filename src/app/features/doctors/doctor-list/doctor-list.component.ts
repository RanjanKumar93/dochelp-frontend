import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DoctorService } from '../../../core/services/doctor.service';
import { DoctorDTO } from '../../../core/models/doctor.model';
import { ALL_SPECIALIZATIONS, Specialization, formatEnumLabel } from '../../../core/models/enums.model';
import { extractErrorMessage, getInitials, resolveMediaUrl } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-doctor-list',
  imports: [FormsModule, RouterLink],
  templateUrl: './doctor-list.component.html',
  styleUrl: './doctor-list.component.scss'
})
export class DoctorListComponent implements OnInit {
  private readonly doctorService = inject(DoctorService);
  private readonly route = inject(ActivatedRoute);

  readonly doctors = signal<DoctorDTO[]>([]);
  readonly specializations = signal<Specialization[]>(ALL_SPECIALIZATIONS);
  readonly selectedSpecialization = signal<Specialization | 'ALL'>('ALL');
  readonly searchQuery = signal('');
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly filteredDoctors = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.doctors();
    return this.doctors().filter((doc) => {
      const fullName = this.doctorDisplayName(doc).toLowerCase();
      const spec = formatEnumLabel(doc.specialization).toLowerCase();
      const license = (doc.licenseNumber ?? '').toLowerCase();
      return fullName.includes(q) || spec.includes(q) || license.includes(q);
    });
  });

  readonly formatLabel = formatEnumLabel;
  readonly getInitials = getInitials;
  readonly resolveMediaUrl = resolveMediaUrl;

  ngOnInit(): void {
    this.doctorService.getSpecializations().subscribe({
      next: (res) => {
        if (res.data?.length) this.specializations.set(res.data);
      },
      error: () => {}
    });

    const specParam = this.route.snapshot.queryParamMap.get('specialization') as Specialization | null;
    if (specParam && ALL_SPECIALIZATIONS.includes(specParam)) {
      this.selectSpecialization(specParam);
    } else {
      this.loadAllDoctors();
    }
  }

  selectSpecialization(spec: Specialization | 'ALL'): void {
    this.selectedSpecialization.set(spec);
    if (spec === 'ALL') {
      this.loadAllDoctors();
    } else {
      this.loading.set(true);
      this.errorMessage.set(null);
      this.doctorService.searchBySpecialization(spec).subscribe({
        next: (res) => {
          this.doctors.set(res.data ?? []);
          this.loading.set(false);
        },
        error: (err) => {
          this.errorMessage.set(extractErrorMessage(err, 'Failed to filter doctors.'));
          this.loading.set(false);
        }
      });
    }
  }

  private loadAllDoctors(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.doctorService.getAllDoctors().subscribe({
      next: (res) => {
        this.doctors.set(res.data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(extractErrorMessage(err, 'Failed to load doctors directory.'));
        this.loading.set(false);
      }
    });
  }

  doctorDisplayName(doc: DoctorDTO): string {
    const combined = [doc.firstName, doc.lastName].filter(Boolean).join(' ').trim();
    return combined || doc.user?.name || `Doctor #${doc.id}`;
  }
}
