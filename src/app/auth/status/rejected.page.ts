import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-rejected-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="mn-unauth-wrapper">
      <div class="mn-unauth-card">
        <div class="mn-unauth-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>

        <span class="mn-unauth-code">Registration Rejected</span>
        <h1 class="mn-unauth-title">Organization Registration Rejected</h1>
        <p class="mn-unauth-desc">
          Unfortunately, your organization registration
          @if (authService.statusContext()?.organizationName; as orgName) {
            for <strong>{{ orgName }}</strong>
          }
          was rejected by the Super Admin.
        </p>

        @if (authService.statusContext()?.rejectionReason; as reason) {
          <div class="mn-status-meta-box is-danger">
            <div><span>Rejection Reason:</span> <strong>{{ reason }}</strong></div>
          </div>
        }

        <div class="mn-unauth-actions">
          <button type="button" class="mn-unauth-btn-primary" (click)="authService.logout()">Back to Login</button>
          <a routerLink="/contact" class="mn-unauth-btn-secondary">Contact Support</a>
        </div>
      </div>
    </section>
  `,
})
export class RejectedPage {
  constructor(readonly authService: AuthService) {}
}
