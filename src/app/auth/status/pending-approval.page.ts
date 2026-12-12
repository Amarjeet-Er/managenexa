import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-pending-approval-page',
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

        <span class="mn-unauth-code is-amber">Account Pending &bull; 24-Hour Review</span>
        <h1 class="mn-unauth-title">Your Account Is Pending Approval</h1>
        <p class="mn-unauth-desc">
          Your organization account
          @if (authService.statusContext()?.organizationName; as orgName) {
            for <strong>{{ orgName }}</strong>
          }
          is currently under verification. Review and approval are completed <strong>within 24 hours</strong>, after which dashboard access is enabled automatically.
        </p>

        <div class="mn-status-meta-box">
          <div><span>Expected Approval Time:</span> <strong>Within 24 Hours</strong></div>
          <div><span>Current Status:</span> <strong>Pending Review</strong></div>
        </div>

        <div class="mn-unauth-actions">
          <button type="button" class="mn-unauth-btn-primary" (click)="authService.logout()">Back to Login</button>
          <a routerLink="/" class="mn-unauth-btn-secondary">Home</a>
        </div>
      </div>
    </section>
  `,
})
export class PendingApprovalPage {
  constructor(readonly authService: AuthService) {}
}
