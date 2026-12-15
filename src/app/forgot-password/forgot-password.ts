import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../service/api';



@Component({
  selector: 'app-forgot-password',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPassword {


  private api = inject(Api);


  email = signal('');

  loading = signal(false);
  message = signal<{ text: string; isError: boolean } | null>(null);


  async handleSubmit(event: Event) {
    event.preventDefault();
    if (!this.email().trim()) {
      this.message.set({ text: 'Please enter your email address.', isError: true });
      return;
    }

    this.loading.set(true);
    this.message.set(null);

    try {
      await this.api.forgotPassword(this.email());
      this.message.set({
        text: 'If an account exists with this email, you will receive password reset instructions shortly.',
        isError: false
      });
      this.email.set('');
    } catch (err: any) {
      this.message.set({
        text: err.message || 'Failed to send reset instructions. Please try again.',
        isError: true
      });
    } finally {
      this.loading.set(false);
    }
  }

}
