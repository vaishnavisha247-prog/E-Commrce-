import { Component, inject, signal } from '@angular/core';
import { LoginRequest } from '../../index.service';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { switchMap } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private auth = inject(AuthService);
  private cartService = inject(CartService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  form: LoginRequest = { email: '', password: '' };
  loading = signal(false);
  error = signal('');
  showPassword = signal(false);

  togglePassword() {
    this.showPassword.update((show) => !show);
  }

  login() {
    if (!this.form.email || !this.form.password) {
      this.error.set('All fields are required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(this.form.email)) {
      this.error.set('Invalid email format');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');

    this.auth
      .login(this.form, !returnUrl)
      .pipe(switchMap(() => this.cartService.syncGuestCartToServer()))
      .subscribe({
        next: () => {
          this.loading.set(false);

          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          }
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(err?.error?.message || 'Invalid email or password');
        },
      });
  }
}
