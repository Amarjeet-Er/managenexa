import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="mn-auth-wrapper">
      <div class="mn-auth-bg" aria-hidden="true"></div>

      <div class="mn-auth-single">
        <div class="mn-auth-card">
          <div class="mn-auth-header">
            <a routerLink="/home" class="mn-auth-brand" aria-label="ManageZio Home">
              <span class="mn-auth-logo" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="mnForgotLogoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stop-color="#0F1B4C" />
                      <stop offset="55%" stop-color="#2563EB" />
                      <stop offset="100%" stop-color="#06B6D4" />
                    </linearGradient>
                  </defs>
                  <rect width="36" height="36" rx="10" fill="url(#mnForgotLogoGrad)" />
                  <path
                    d="M6.5 25V11L12.5 19L18.5 11V25M21 11.5H29.5L21 24.5H29.5"
                    stroke="#FFFFFF"
                    stroke-width="2.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
              <span class="mn-auth-brand-name">Manage<span>Zio</span></span>
            </a>

            <h1 class="mn-auth-title">Reset Password</h1>
            <p class="mn-auth-subtitle">
              Enter your ManageZio email address to request password reset instructions.
            </p>
          </div>

          <form class="mn-auth-form" (ngSubmit)="onSubmit()" #forgotForm="ngForm" novalidate>
            <div class="mn-auth-field">
              <label for="forgot-email">Email Address</label>
              <div class="mn-auth-input-wrap">
                <span class="mn-auth-input-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  required
                  email
                  [(ngModel)]="email"
                  #emailRef="ngModel"
                  placeholder="Enter your email address"
                />
              </div>
              @if (emailRef.invalid && (emailRef.touched || submitted)) {
                <span class="mn-auth-error">Please enter a valid email address.</span>
              }
            </div>

            <button type="submit" class="mn-auth-submit" [disabled]="isSubmitting()">
              {{ isSubmitting() ? 'Sending...' : 'Send Reset Instructions' }}
            </button>
          </form>

          <div class="mn-auth-footer">
            <span>Remembered your password?</span>
            <a routerLink="/login">Back to Login</a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ForgotPasswordPage {
  email = '';
  submitted = false;
  readonly isSubmitting = signal(false);
  readonly found = signal(false);
  readonly feedbackMessage = signal('');

  constructor(private readonly authService: AuthService) { }

  async onSubmit(): Promise<void> {
    this.submitted = true;
    this.feedbackMessage.set('');

    if (!this.email.trim()) {
      this.found.set(false);
      this.feedbackMessage.set('Please enter your email address.');
      return;
    }

    this.isSubmitting.set(true);
    try {
      const res = await this.authService.requestPasswordResetAsync(this.email);
      this.found.set(res.found);
      this.feedbackMessage.set(res.message);
    } finally {
      this.isSubmitting.set(false);
    }
  }
}

