import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { OrganizationType, UserRole } from '../models/auth.model';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-signup-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="mn-auth-wrapper">
      <div class="mn-auth-bg" aria-hidden="true"></div>

      <div class="mn-auth-signup-wrap">
        <div class="mn-auth-card">
          <div class="mn-auth-header">
            <a routerLink="/" class="mn-auth-brand" aria-label="ManageNexa Home">
              <span class="mn-auth-logo" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="mnSignupLogoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stop-color="#0F1B4C" />
                      <stop offset="55%" stop-color="#2563EB" />
                      <stop offset="100%" stop-color="#3B82F6" />
                    </linearGradient>
                  </defs>
                  <rect width="36" height="36" rx="10" fill="url(#mnSignupLogoGrad)" />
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

            <h1 class="mn-auth-title">Create Your Account</h1>
            <p class="mn-auth-subtitle">
              Set up your ManageNexa workspace for free. Choose your organization type and role to preview your dynamic dashboard.
            </p>
          </div>

          <form class="mn-auth-form" (ngSubmit)="onSubmit()" #signupForm="ngForm" novalidate>
            <div class="mn-auth-row">
              <!-- Full Name -->
              <div class="mn-auth-field">
                <label for="signup-name">Full Name</label>
                <div class="mn-auth-input-wrap">
                  <span class="mn-auth-input-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    id="signup-name"
                    name="name"
                    type="text"
                    required
                    [(ngModel)]="name"
                    #nameRef="ngModel"
                    placeholder="e.g. Aarav Sharma"
                  />
                </div>
                @if (nameRef.invalid && (nameRef.touched || submitted)) {
                  <span class="mn-auth-error">Full name is required.</span>
                }
              </div>

              <!-- Email -->
              <div class="mn-auth-field">
                <label for="signup-email">Email Address</label>
                <div class="mn-auth-input-wrap">
                  <span class="mn-auth-input-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    required
                    email
                    [(ngModel)]="email"
                    #emailRef="ngModel"
                    placeholder="you@organization.com"
                  />
                </div>
                @if (emailRef.invalid && (emailRef.touched || submitted)) {
                  <span class="mn-auth-error">Please enter a valid email address.</span>
                }
              </div>
            </div>

            <div class="mn-auth-row">
              <!-- Organization Name -->
              <div class="mn-auth-field">
                <label for="signup-org-name">Organization Name</label>
                <div class="mn-auth-input-wrap">
                  <span class="mn-auth-input-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="4" y="2" width="16" height="20" rx="2" />
                      <path d="M9 22v-4h6v4" />
                    </svg>
                  </span>
                  <input
                    id="signup-org-name"
                    name="organizationName"
                    type="text"
                    required
                    [(ngModel)]="organizationName"
                    #orgNameRef="ngModel"
                    placeholder="e.g. Horizon Public School"
                  />
                </div>
                @if (orgNameRef.invalid && (orgNameRef.touched || submitted)) {
                  <span class="mn-auth-error">Organization name is required.</span>
                }
              </div>

              <!-- Branch Name -->
              <div class="mn-auth-field">
                <label for="signup-branch">Branch / Campus Name</label>
                <div class="mn-auth-input-wrap">
                  <span class="mn-auth-input-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <input
                    id="signup-branch"
                    name="branchName"
                    type="text"
                    [(ngModel)]="branchName"
                    placeholder="Main Branch"
                  />
                </div>
              </div>
            </div>

            <div class="mn-auth-row">
              <!-- Organization Type -->
              <div class="mn-auth-field">
                <label for="signup-org-type">Organization Type</label>
                <select id="signup-org-type" name="organizationType" [(ngModel)]="organizationType" class="mn-auth-select">
                  @for (opt of orgTypes; track opt.value) {
                    <option [value]="opt.value">{{ opt.label }}</option>
                  }
                </select>
              </div>

              <!-- Role -->
              <div class="mn-auth-field">
                <label for="signup-role">Your Role</label>
                <select id="signup-role" name="role" [(ngModel)]="role" class="mn-auth-select">
                  @for (r of roles; track r.value) {
                    <option [value]="r.value">{{ r.label }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="mn-auth-row">
              <!-- Password -->
              <div class="mn-auth-field">
                <label for="signup-password">Password</label>
                <div class="mn-auth-input-wrap">
                  <span class="mn-auth-input-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="signup-password"
                    name="password"
                    [type]="showPassword ? 'text' : 'password'"
                    required
                    minlength="6"
                    [(ngModel)]="password"
                    #passRef="ngModel"
                    placeholder="Min. 6 characters"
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
                @if (passRef.invalid && (passRef.touched || submitted)) {
                  <span class="mn-auth-error">Password must be at least 6 characters.</span>
                }
              </div>

              <!-- Confirm Password -->
              <div class="mn-auth-field">
                <label for="signup-confirm">Confirm Password</label>
                <div class="mn-auth-input-wrap">
                  <span class="mn-auth-input-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="signup-confirm"
                    name="confirmPassword"
                    [type]="showPassword ? 'text' : 'password'"
                    required
                    [(ngModel)]="confirmPassword"
                    placeholder="Re-enter password"
                  />
                </div>
                @if (submitted && confirmPassword !== password) {
                  <span class="mn-auth-error">Passwords do not match.</span>
                }
              </div>
            </div>

            <div class="mn-auth-options">
              <label class="mn-auth-remember">
                <input type="checkbox" name="acceptTerms" [(ngModel)]="acceptTerms" />
                <span>I agree to the demo Terms &amp; Privacy Policy (mock local session only)</span>
              </label>
            </div>

            @if (errorMessage) {
              <div class="mn-auth-alert is-error" role="alert">
                <span>{{ errorMessage }}</span>
              </div>
            }

            @if (successMessage) {
              <div class="mn-auth-alert is-success" role="status">
                <span>{{ successMessage }}</span>
              </div>
            }

            <button type="submit" class="mn-auth-submit" [disabled]="isRedirecting">
              {{ isRedirecting ? 'Creating Workspace...' : 'Create Free Account' }}
            </button>
          </form>

          <div class="mn-auth-footer">
            <span>Already have an account?</span>
            <a routerLink="/login">Login</a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class SignupPage {
  name = '';
  email = '';
  organizationName = '';
  branchName = 'Main Branch';
  organizationType: OrganizationType = 'company';
  role: UserRole = 'admin';
  password = '';
  confirmPassword = '';
  acceptTerms = true;
  showPassword = false;
  submitted = false;
  isRedirecting = false;
  errorMessage = '';
  successMessage = '';

  readonly orgTypes: { value: OrganizationType; label: string }[] = [
    { value: 'company', label: 'Company' },
    { value: 'shop', label: 'Shop / Retail' },
    { value: 'school', label: 'School' },
    { value: 'college', label: 'College' },
    { value: 'coaching', label: 'Coaching Institute' },
    { value: 'factory', label: 'Factory' },
    { value: 'hospital', label: 'Hospital' },
    { value: 'other', label: 'Other Organizations' },
  ];

  readonly roles: { value: UserRole; label: string }[] = [
    { value: 'owner', label: 'Owner' },
    { value: 'admin', label: 'Admin' },
    { value: 'manager', label: 'Manager' },
    { value: 'employee', label: 'Employee' },
    { value: 'teacher', label: 'Teacher' },
    { value: 'student', label: 'Student' },
    { value: 'parent', label: 'Parent' },
    { value: 'staff', label: 'Staff' },
    { value: 'customer', label: 'Customer' },
  ];

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.name.trim() || !this.email.trim() || !this.organizationName.trim() || this.password.length < 6) {
      this.errorMessage = 'Please fill out all required fields properly.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Password and Confirm Password do not match.';
      return;
    }

    if (!this.acceptTerms) {
      this.errorMessage = 'Please accept the terms to continue.';
      return;
    }

    const res = this.authService.register({
      name: this.name,
      email: this.email,
      password: this.password,
      organizationType: this.organizationType,
      organizationName: this.organizationName,
      branchName: this.branchName,
      role: this.role,
    });

    if (!res.success || !res.user) {
      this.errorMessage = res.message;
      return;
    }

    this.successMessage = res.message;
    this.isRedirecting = true;
    const targetRoute = res.user.dashboardRoute;
    setTimeout(() => {
      void this.router.navigate([targetRoute]);
    }, 350);
  }
}

