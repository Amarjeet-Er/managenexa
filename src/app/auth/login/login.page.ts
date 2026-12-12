import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { OtpVerifyComponent } from '../components/otp-verify/otp-verify.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, OtpVerifyComponent],
  template: `
    <section class="mn-auth-wrapper">
      <div class="mn-auth-bg" aria-hidden="true"></div>

      <div class="mn-auth-single">
        @if (pendingOtpEmail()) {
          <app-otp-verify
            [email]="pendingOtpEmail()"
            [showBackButton]="true"
            (verified)="onLoginOtpVerified()"
            (cancelled)="pendingOtpEmail.set('')"
          />
        } @else {
        <div class="mn-auth-card">
          <div class="mn-auth-header">
            <h1 class="mn-auth-title">Welcome back</h1>
            <p class="mn-auth-subtitle">One common login for Super Admin, Owners, Admins, and all Organization Users.</p>
          </div>

          <form class="mn-auth-form" (ngSubmit)="onSubmit()" #loginForm="ngForm" autocomplete="off" novalidate>
            <div class="mn-auth-field">
              <label for="login-email">Email Address</label>
              <div class="mn-auth-input-wrap">
                <span class="mn-auth-input-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  email
                  [(ngModel)]="email"
                  #emailModel="ngModel"
                  placeholder="Enter your email address"
                  autocomplete="email"
                />
              </div>
              @if (emailModel.invalid && (emailModel.touched || submitted)) {
                <span class="mn-auth-error">Please enter a valid email address.</span>
              }
            </div>

            <div class="mn-auth-field">
              <div class="mn-auth-label-row">
                <label for="login-password">Password</label>
                <a routerLink="/forgot-password" class="mn-auth-link">Forgot Password?</a>
              </div>
              <div class="mn-auth-input-wrap">
                <span class="mn-auth-input-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="login-password"
                  name="loginSecret"
                  type="text"
                  [style.-webkit-text-security]="showPassword ? 'none' : 'disc'"
                  required
                  minlength="4"
                  [(ngModel)]="password"
                  #passModel="ngModel"
                  placeholder="Enter your password"
                  autocomplete="off"
                />
                <button
                  type="button"
                  class="mn-auth-eye-btn"
                  (click)="showPassword = !showPassword"
                  [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'"
                >
                  {{ showPassword ? 'Hide' : 'Show' }}
                </button>
              </div>
              @if (passModel.invalid && (passModel.touched || submitted)) {
                <span class="mn-auth-error">Please enter your password.</span>
              }
            </div>

            <div class="mn-auth-options">
              <label class="mn-auth-remember">
                <input type="checkbox" name="rememberMe" [(ngModel)]="rememberMe" />
                <span>Remember Me</span>
              </label>
            </div>

            <button type="submit" class="mn-auth-submit" [disabled]="isRedirecting() || !rememberMe">
              @if (isRedirecting()) {
                <span class="mn-auth-spinner" aria-hidden="true"></span>
                <span>Signing in</span>
              } @else {
                <span>Login</span>
              }
            </button>
          </form>

          <div class="mn-auth-footer">
            <span>Organization Owner?</span>
            <a routerLink="/signup">Register Organization</a>
          </div>
        </div>
        }
      </div>
    </section>
  `,
})
export class LoginPage implements OnInit {
  email = '';
  password = '';
  rememberMe = false;
  showPassword = false;
  submitted = false;
  readonly isRedirecting = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    const remembered = this.authService.getRememberedEmail();
    if (remembered) {
      this.email = remembered;
      this.rememberMe = true;
    }
  }

  async onSubmit(): Promise<void> {
    if (this.isRedirecting() || this.pendingOtpEmail()) return;
    this.submitted = true;
    this.errorMessage.set('');
    this.successMessage.set('');

    if (!this.email.trim() || !this.password) {
      this.errorMessage.set('Please enter both your email address and password.');
      return;
    }

    this.isRedirecting.set(true);
    try {
      const result = await this.authService.loginAsync(this.email, this.password, this.rememberMe);

      if (!result.success) {
        this.isRedirecting.set(false);
        this.errorMessage.set(result.message);
        if (result.blockedReason === 'email-unverified') {
          this.errorMessage.set('');
          this.pendingOtpEmail.set(this.email.trim());
          return;
        }
        if (result.blockedReason === 'pending') {
          setTimeout(() => void this.router.navigate(['/pending-approval']), 650);
        } else if (result.blockedReason === 'rejected') {
          setTimeout(() => void this.router.navigate(['/rejected']), 900);
        } else if (result.blockedReason === 'suspended' || result.blockedReason === 'inactive') {
          setTimeout(() => void this.router.navigate(['/suspended']), 750);
        }
        return;
      }

      if (!result.user) {
        this.isRedirecting.set(false);
        return;
      }

      this.successMessage.set(result.message);
      const targetRoute = result.user.dashboardRoute;
      const navigated = await this.router.navigateByUrl(targetRoute).catch(() => false);
      if ((!navigated || this.router.url.startsWith('/login')) && typeof window !== 'undefined') {
        window.location.assign(targetRoute);
      }
    } finally {
      this.isRedirecting.set(false);
    }
  }

  readonly pendingOtpEmail = signal('');

  async onLoginOtpVerified(): Promise<void> {
    this.pendingOtpEmail.set('');
    await this.onSubmit();
  }
}
