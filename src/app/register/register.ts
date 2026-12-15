import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../service/api';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {


  private api = inject(Api);
  private router = inject(Router);

  username = signal('');
  email = signal('');
  password = signal('');

  error = signal('');
  success = signal('');

  loading = signal(false);



  async handleSubmit(event: Event) {
    event.preventDefault();
    this.error.set('');
    this.success.set('');
    this.loading.set(true);

    try {
      await this.api.register({
        username: this.username(),
        email: this.email(),
        password: this.password()
      });

      this.success.set('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 1500);
    } catch (err: any) {
      this.error.set(err.message || 'Registration failed. Username or email may already exist.');
    } finally {
      this.loading.set(false);
    }
  }

}
