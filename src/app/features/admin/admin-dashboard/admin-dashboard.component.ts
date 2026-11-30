import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { RoleService } from '../../../core/services/role.service';
import { ToastService } from '../../../core/services/toast.service';
import { Role, UserDTO } from '../../../core/models/auth.model';
import { extractErrorMessage, getInitials, resolveMediaUrl } from '../../../core/utils/http-error.util';

@Component({
  selector: 'app-admin-dashboard',
  imports: [FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly toast = inject(ToastService);

  readonly activeTab = signal<'USERS' | 'ROLES'>('USERS');
  readonly users = signal<UserDTO[]>([]);
  readonly roles = signal<Role[]>([]);
  readonly userSearch = signal('');
  readonly loadingUsers = signal(true);
  readonly loadingRoles = signal(true);

  readonly newRoleName = signal('');
  readonly editingRoleId = signal<number | null>(null);
  readonly editingRoleName = signal('');

  readonly filteredUsers = computed(() => {
    const q = this.userSearch().trim().toLowerCase();
    if (!q) return this.users();
    return this.users().filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.roles ?? []).some((r) => r.name.toLowerCase().includes(q))
    );
  });

  readonly getInitials = getInitials;
  readonly resolveMediaUrl = resolveMediaUrl;

  ngOnInit(): void {
    this.loadUsers();
    this.loadRoles();
  }

  loadUsers(): void {
    this.loadingUsers.set(true);
    this.userService.getAllUsers().subscribe({
      next: (res) => {
        this.users.set(res.data ?? []);
        this.loadingUsers.set(false);
      },
      error: (err) => {
        this.toast.error(extractErrorMessage(err, 'Failed to load users.'));
        this.loadingUsers.set(false);
      }
    });
  }

  loadRoles(): void {
    this.loadingRoles.set(true);
    this.roleService.getAllRoles().subscribe({
      next: (res) => {
        this.roles.set(res.data ?? []);
        this.loadingRoles.set(false);
      },
      error: (err) => {
        this.toast.error(extractErrorMessage(err, 'Failed to load roles.'));
        this.loadingRoles.set(false);
      }
    });
  }

  createRole(): void {
    const name = this.newRoleName().trim().toUpperCase();
    if (!name) return;

    this.roleService.createRole({ name }).subscribe({
      next: (res) => {
        this.toast.success(res.message || `Role "${name}" created.`);
        this.newRoleName.set('');
        this.loadRoles();
      },
      error: (err) => this.toast.error(extractErrorMessage(err, 'Could not create role.'))
    });
  }

  startEditRole(role: Role): void {
    if (!role.id) return;
    this.editingRoleId.set(role.id);
    this.editingRoleName.set(role.name);
  }

  cancelEditRole(): void {
    this.editingRoleId.set(null);
    this.editingRoleName.set('');
  }

  saveEditRole(id: number): void {
    const name = this.editingRoleName().trim().toUpperCase();
    if (!name) return;

    this.roleService.updateRole({ id, name }).subscribe({
      next: (res) => {
        this.toast.success(res.message || 'Role updated.');
        this.cancelEditRole();
        this.loadRoles();
      },
      error: (err) => this.toast.error(extractErrorMessage(err, 'Could not update role.'))
    });
  }

  deleteRole(role: Role): void {
    if (!role.id) return;
    if (!confirm(`Delete role "${role.name}"?`)) return;

    this.roleService.deleteRole(role.id).subscribe({
      next: (res) => {
        this.toast.success(res.message || 'Role deleted.');
        this.loadRoles();
      },
      error: (err) => this.toast.error(extractErrorMessage(err, 'Could not delete role.'))
    });
  }
}
