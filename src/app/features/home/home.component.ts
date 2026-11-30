import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AppointmentService } from '../../core/services/appointment.service';
import { ToastService } from '../../core/services/toast.service';
import { AppointmentDTO } from '../../core/models/appointment.model';
import { ALL_SPECIALIZATIONS, Specialization, formatEnumLabel } from '../../core/models/enums.model';

@Component({
  selector: 'app-home',
  imports: [RouterLink, DatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly appointmentService = inject(AppointmentService);
  private readonly toast = inject(ToastService);

  readonly specializations: Specialization[] = ALL_SPECIALIZATIONS;
  readonly appointments = signal<AppointmentDTO[]>([]);
  readonly loadingSummary = signal(false);

  readonly upcomingAppointments = computed(() =>
    this.appointments().filter((a) => a.status === 'SCHEDULED')
  );

  readonly completedCount = computed(() =>
    this.appointments().filter((a) => a.status === 'COMPLETED').length
  );

  readonly formatLabel = formatEnumLabel;

  ngOnInit(): void {
    // Handle Google OAuth2 redirect: http://localhost:4200/home?token=...&roles=...
    const queryParams = this.route.snapshot.queryParamMap;
    const oauthToken = queryParams.get('token');
    const oauthRoles = queryParams.get('roles');

    if (oauthToken) {
      this.auth.handleOAuthCallback(oauthToken, oauthRoles);
      this.toast.success('Signed in with Google successfully.');
      this.router.navigate(['/home'], { replaceUrl: true });
    }

    if (this.auth.isAuthenticated()) {
      this.loadDashboardSummary();
    }
  }

  private loadDashboardSummary(): void {
    this.loadingSummary.set(true);
    this.appointmentService.getMyAppointments().subscribe({
      next: (res) => {
        this.appointments.set(res.data ?? []);
        this.loadingSummary.set(false);
      },
      error: () => {
        this.loadingSummary.set(false);
      }
    });
  }
}
