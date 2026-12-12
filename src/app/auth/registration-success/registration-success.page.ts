import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-registration-success-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="mn-unauth-wrapper">
      <div class="mn-unauth-card">
        <div class="mn-unauth-icon is-amber" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>

        <span class="mn-unauth-code is-amber">Account Pending Approval</span>
        <h1 class="mn-unauth-title">Your Account Is Pending Approval</h1>
        <p class="mn-unauth-desc">
          Your organization workspace has been registered and is currently pending review. It
          <strong>will be approved within 24 hours</strong>, and dashboard access will unlock automatically once approved.
        </p>

        @if (organizationName) {
          <div class="mn-status-meta-box">
            <div><span>Organization:</span> <strong>{{ organizationName }}</strong></div>
            <div><span>Organization ID:</span> <code>{{ organizationId }}</code></div>
            <div><span>Owner Email:</span> <strong>{{ ownerEmail }}</strong></div>
            <div><span>Approval Timeline:</span> <strong>Within 24 Hours</strong></div>
            <div><span>Status:</span> <strong>Pending Approval</strong></div>
          </div>
        } @else {
          <div class="mn-status-meta-box">
            <div><span>Approval Timeline:</span> <strong>Within 24 Hours</strong></div>
            <div><span>Status:</span> <strong>Pending Approval</strong></div>
          </div>
        }

        <div class="mn-unauth-actions">
          <a routerLink="/login" class="mn-unauth-btn-primary">Go to Login</a>
          <a routerLink="/" class="mn-unauth-btn-secondary">Back to Home</a>
        </div>
      </div>
    </section>
  `,
})
export class RegistrationSuccessPage {
  organizationId = '';
  organizationName = '';
  ownerEmail = '';

  constructor(router: Router) {
    const nav = router.getCurrentNavigation()?.extras.state as
      | { organizationId?: string; organizationName?: string; ownerEmail?: string }
      | undefined;
    this.organizationId = nav?.organizationId ?? '';
    this.organizationName = nav?.organizationName ?? '';
    this.ownerEmail = nav?.ownerEmail ?? '';
  }
}
