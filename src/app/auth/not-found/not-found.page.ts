import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="mn-unauth-wrapper">
      <div class="mn-unauth-card">
        <div class="mn-unauth-icon is-blue" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>

        <span class="mn-unauth-code is-blue">404 — Page Not Found</span>
        <h1 class="mn-unauth-title">Page Not Found</h1>
        <p class="mn-unauth-desc">
          The page or route you are looking for does not exist or has been moved.
        </p>

        <div class="mn-unauth-actions">
          @if (authService.currentUser(); as user) {
            <a [routerLink]="user.dashboardRoute" class="mn-unauth-btn-primary">Back to My Dashboard</a>
          } @else {
            <a routerLink="/" class="mn-unauth-btn-primary">Go to Home</a>
            <a routerLink="/login" class="mn-unauth-btn-secondary">Go to Login</a>
          }
        </div>
      </div>
    </section>
  `,
})
export class NotFoundPage {
  constructor(readonly authService: AuthService) {}
}

