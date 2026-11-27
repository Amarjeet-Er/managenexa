import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { MOCK_USERS } from '../mock-data/mock-users.data';
import { MockUser } from '../models/auth.model';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="mn-auth-wrapper">
      <div class="mn-auth-bg" aria-hidden="true"></div>

      <div class="mn-auth-layout">
        <!-- Main Login Card -->
        <div class="mn-auth-card">
          <div class="mn-auth-header">
            <a routerLink="/home" class="mn-auth-brand" aria-label="ManageNexa Home">
              <span class="mn-auth-logo" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="mnAuthLogoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stop-color="#0F1B4C" />
                      <stop offset="55%" stop-color="#2563EB" />
                      <stop offset="100%" stop-color="#3B82F6" />
                    </linearGradient>
                  </defs>
                  <rect width="36" height="36" rx="10" fill="url(#mnAuthLogoGrad)" />
                  <path
                    d="M7.5 25V11L13.5 19.5L19.5 11V25M19.5 11L28.5 25V11"
                    stroke="#FFFFFF"
                    stroke-width="2.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
              <span class="mn-auth-brand-name">Manage<span>Nexa</span></span>
            </a>

            <h1 class="mn-auth-title">Welcome back</h1>
            <p class="mn-auth-subtitle">Sign in to access your role-based ManageNexa workspace.</p>
          </div>

          <form class="mn-auth-form" (ngSubmit)="onSubmit()" #loginForm="ngForm" novalidate>
            <!-- Email Address -->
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
                  placeholder="name@managenexa.com"
                  autocomplete="email"
                />
              </div>
              @if (emailModel.invalid && (emailModel.touched || submitted)) {
                <span class="mn-auth-error">Please enter a valid email address.</span>
              }
            </div>

            <!-- Password -->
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
                  name="password"
                  [type]="showPassword ? 'text' : 'password'"
                  required
                  minlength="4"
                  [(ngModel)]="password"
                  #passModel="ngModel"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                />
                <button
                  type="button"
                  class="mn-auth-eye-btn"
                  (click)="showPassword = !showPassword"
                  [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'"
                >
                  @if (showPassword) {
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  } @else {
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  }
                </button>
              </div>
              @if (passModel.invalid && (passModel.touched || submitted)) {
                <span class="mn-auth-error">Please enter your password.</span>
              }
            </div>

            <!-- Remember Me -->
            <div class="mn-auth-options">
              <label class="mn-auth-remember">
                <input type="checkbox" name="rememberMe" [(ngModel)]="rememberMe" />
                <span>Remember Me</span>
              </label>
            </div>

            <!-- Feedback Messages -->
            @if (errorMessage) {
              <div class="mn-auth-alert is-error" role="alert">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{{ errorMessage }}</span>
              </div>
            }

            @if (successMessage) {
              <div class="mn-auth-alert is-success" role="status">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>{{ successMessage }}</span>
              </div>
            }

            <button type="submit" class="mn-auth-submit" [disabled]="isRedirecting">
              {{ isRedirecting ? 'Signing in...' : 'Login' }}
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </form>

          <div class="mn-auth-footer">
            <span>New to ManageNexa?</span>
            <a routerLink="/signup">Create Account</a>
          </div>
        </div>

        <!-- Quick Demo Credentials Panel (24 Roles) -->
        <aside class="mn-demo-panel" aria-label="Demo login credentials">
          <div class="mn-demo-header">
            <div>
              <span class="mn-demo-badge">10 Roles &bull; 8 Organizations</span>
              <h2 class="mn-demo-title">Dummy Credentials</h2>
              <p class="mn-demo-subtitle">
                Notice how School Admin, College Admin, Hospital Admin &amp; Company Admin all share <code>/admin/dashboard</code> with dynamic content.
              </p>
            </div>
            <input
              type="search"
              class="mn-demo-search"
              [(ngModel)]="roleSearch"
              name="roleSearch"
              placeholder="Filter role or email..."
              aria-label="Filter demo roles"
            />
          </div>

          <div class="mn-demo-list">
            @for (user of filteredUsers; track user.id) {
              <button type="button" class="mn-demo-item" (click)="fillCredentials(user)">
                <div class="mn-demo-item-top">
                  <span class="mn-demo-role">{{ user.roleLabel }}</span>
                  <span class="mn-demo-fill">Use</span>
                </div>
                <div class="mn-demo-creds">
                  <span>{{ user.email }}</span>
                  <code>{{ user.password }}</code>
                </div>
              </button>
            }
            @if (filteredUsers.length === 0) {
              <p class="mn-demo-empty">No matching roles found.</p>
            }
          </div>
        </aside>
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
  isRedirecting = false;
  errorMessage = '';
  successMessage = '';
  roleSearch = '';

  readonly demoUsers = MOCK_USERS;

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

  get filteredUsers(): readonly MockUser[] {
    const q = this.roleSearch.trim().toLowerCase();
    if (!q) {
      return this.demoUsers;
    }
    return this.demoUsers.filter(
      (u) =>
        u.roleLabel.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.organizationName.toLowerCase().includes(q),
    );
  }

  fillCredentials(user: MockUser): void {
    this.email = user.email;
    this.password = user.password;
    this.errorMessage = '';
    this.successMessage = '';
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Please enter both your email address and password.';
      return;
    }

    const result = this.authService.login(this.email, this.password, this.rememberMe);
    if (!result.success || !result.user) {
      this.errorMessage = result.message;
      return;
    }

    this.successMessage = result.message;
    this.isRedirecting = true;

    const targetRoute = result.user.dashboardRoute;
    setTimeout(() => {
      void this.router.navigate([targetRoute]);
    }, 350);
  }
}

