import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-suspended-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="mn-unauth-wrapper">
      <div class="mn-unauth-card">
        <div class="mn-unauth-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
          </svg>
        </div>

        <span class="mn-unauth-code">Access Suspended</span>
        <h1 class="mn-unauth-title">Organization or Account Suspended</h1>
        <p class="mn-unauth-desc">
          Access to
          @if (authService.statusContext()?.organizationName; as orgName) {
            <strong>{{ orgName }}</strong>
          } @else {
            this workspace
          }
          has been temporarily suspended or deactivated. Please contact your Super Admin or Organization Owner.
        </p>

        <div class="mn-unauth-actions">
          <button type="button" class="mn-unauth-btn-primary" (click)="authService.logout()">Back to Login</button>
          <a routerLink="/contact" class="mn-unauth-btn-secondary">Contact Support</a>
        </div>
      </div>
    </section>
  `,
})
export class SuspendedPage {
  constructor(readonly authService: AuthService) {}
}
