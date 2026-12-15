import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../../service/api';



interface UserItem {
  id: number;
  username: string;
  email: string;
  provider: string;
  roles: string[];
  profilePictureUrl?: string;
}

@Component({
  selector: 'app-users',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users {

  private api = inject(Api);
  private router = inject(Router);

  users = signal<UserItem[]>([]);
  roleFilter = signal<string>(''); // empty means everybody

  // Role Management Form State
  targetIdentifier = signal('');
  targetRole = signal('AUTHOR');

  // Modal State for Role Revocation Confirmation
  showRemoveModal = signal(false);

  loading = signal(true);
  statusMessage = signal<{ text: string; isError: boolean } | null>(null);


  showNotification(text: string, isError = false) {
    this.statusMessage.set({ text, isError });
    setTimeout(() => this.statusMessage.set(null), 5000);
  }

  async ngOnInit() {
    if (!this.api.isAuthenticated() || !this.api.isAdmin()) {
      this.router.navigate(['/login']);
      return;
    }

    await this.fetchUsersData();
  }

  async fetchUsersData() {
    this.loading.set(true);
    try {
      const filter = this.roleFilter();
      const usersRes: any = await this.api.getAllUsers(filter || undefined);
      this.users.set(usersRes.data || usersRes || []);
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to load user directory.', true);
    } finally {
      this.loading.set(false);
    }
  }
  // 1. Assign Role Handler
  async handleAddRole(event: Event) {
    event.preventDefault();
    if (!this.targetIdentifier()) return;

    try {
      await this.api.addRoleToUser(this.targetIdentifier(), this.targetRole());
      this.showNotification(`Role ${this.targetRole()} successfully assigned to ${this.targetIdentifier()}!`);
      this.targetIdentifier.set('');
      await this.fetchUsersData();
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to assign role.', true);
    }
  }

    // 2. Trigger Remove Role Confirmation Modal
  handleTriggerRemoveRole(event: Event) {
    event.preventDefault();
    if (!this.targetIdentifier()) return;
    this.showRemoveModal.set(true);
  }

  // 3. Execute Confirmed Role Removal
  async handleConfirmRemoveRole() {
    this.showRemoveModal.set(false);
    try {
      await this.api.removeRoleFromUser(this.targetIdentifier(), this.targetRole());
      this.showNotification(`Role ${this.targetRole()} successfully removed from ${this.targetIdentifier()}!`);
      this.targetIdentifier.set('');
      await this.fetchUsersData();
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to remove role.', true);
    }
  }

  async onRoleFilterChange(newFilter: string) {
    this.roleFilter.set(newFilter);
    await this.fetchUsersData();
  }


}
