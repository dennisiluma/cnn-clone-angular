import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../service/api';


@Component({
  selector: 'app-login',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {


  private api = inject(Api);
  private router = inject(Router);


  emailOrUsername = signal('');
  password = signal('');
  error = signal('');
  loading = signal(false);

  async handleSubmit(event: Event) {
    event.preventDefault();
    this.error.set('');
    this.loading.set(true);

    try {
      await this.api.login({
        emailOrUsername: this.emailOrUsername(),
        password: this.password()
      });

      this.router.navigate(['/']);
    } catch (err: any) {
      this.error.set(err.message || 'Invalid credentials. Please try again.');
      this.loading.set(false);
    }
  }


}
