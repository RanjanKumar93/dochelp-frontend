import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { getInitials, resolveMediaUrl } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  avatarUrl(): string | null {
    return resolveMediaUrl(this.auth.currentUser()?.profilePictureUrl);
  }

  initials(): string {
    return getInitials(this.auth.currentUser()?.name ?? this.auth.currentUser()?.email);
  }

  logout(): void {
    this.closeMenu();
    this.auth.logout(true);
  }
}
