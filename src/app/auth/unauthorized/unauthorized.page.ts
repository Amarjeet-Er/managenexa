import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-unauthorized-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="mn-unauth-wrapper">
      <div class="mn-unauth-card">
        <div class="mn-unauth-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        <span class="mn-unauth-code">403 — Access Restricted</span>
        <h1 class="mn-unauth-title">Unauthorized Access</h1>
        <p class="mn-unauth-desc">
          You do not have permission to view another role's dashboard.
          @if (authService.currentUser(); as user) {
            You are currently signed in as <strong>{{ user.roleLabel }}</strong> ({{ user.email }}).
          }
        </p>

        <div class="mn-unauth-actions">
          @if (authService.currentUser(); as user) {
            <a [routerLink]="user.dashboardRoute" class="mn-unauth-btn-primary">Go to My Dashboard</a>
            <button type="button" class="mn-unauth-btn-secondary" (click)="authService.logout()">Logout & Switch Role</button>
          } @else {
            <a routerLink="/login" class="mn-unauth-btn-primary">Go to Login</a>
          }
        </div>
      </div>
    </section>
  `,
})
export class UnauthorizedPage {
  constructor(readonly authService: AuthService) {}
}

