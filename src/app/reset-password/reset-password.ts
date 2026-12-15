import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../service/api';

@Component({
  selector: 'app-reset-password',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css',
})
export class ResetPassword {
  private api = inject(Api);

  private route = inject(ActivatedRoute);
  private router = inject(Router);

  resetCode = signal('');
  password = signal('');
  confirmPassword = signal('');
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  loading = signal(false);
  message = signal<{ text: string; isError: boolean } | null>(null);


    ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.resetCode.set(params['code'] || '');
    });
  }



  async handleSubmit(event: Event) {
    event.preventDefault();
    if (!this.resetCode()) {
      this.message.set({ text: 'Invalid or missing reset code.', isError: true });
      return;
    }

    if (this.password() !== this.confirmPassword()) {
      this.message.set({ text: 'Passwords do not match.', isError: true });
      return;
    }

    if (this.password().length < 4) {
      this.message.set({ text: 'Password must be at least 4 characters long.', isError: true });
      return;
    }

    this.loading.set(true);
    this.message.set(null);

    try {
      await this.api.resetPassword({ code: this.resetCode(), newPassword: this.password() });
      this.message.set({
        text: 'Password successfully reset! Redirecting to login...',
        isError: false
      });

      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2500);
    } catch (err: any) {
      this.message.set({
        text: err.message || 'Failed to reset password. The link may have expired.',
        isError: true
      });
    } finally {
      this.loading.set(false);
    }
  }
}
