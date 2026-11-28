import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-cta',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section id="contact" class="cta-section" aria-labelledby="cta-heading">
      <!-- Decorative Background SVG Patterns -->
      <div class="cta-bg-decor" aria-hidden="true">
        <svg
          class="cta-circles"
          viewBox="0 0 800 500"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle cx="110" cy="90" r="140" stroke="white" stroke-width="1.5" stroke-opacity="0.08" />
          <circle cx="110" cy="90" r="210" stroke="white" stroke-width="1" stroke-opacity="0.06" />
          <circle cx="690" cy="410" r="160" fill="white" fill-opacity="0.05" />
          <circle cx="710" cy="110" r="95" stroke="white" stroke-width="1.5" stroke-opacity="0.08" />
          <circle cx="180" cy="420" r="70" fill="white" fill-opacity="0.05" />
        </svg>

        <svg class="cta-dots" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="cta-dot-grid" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="white" fill-opacity="0.08" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cta-dot-grid)" />
        </svg>
      </div>

      <div class="cta-container">
        <div class="cta-content">
          <h2 id="cta-heading" class="cta-heading">Ready to Simplify Your Organization Management?</h2>
          <p class="cta-description">Bring your people, processes, and operations together with ManageNexa.</p>
          <div class="cta-actions">
            <a routerLink="/pricing" class="cta-btn cta-btn-primary">
              <span>Get Started Today</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </a>
            <a routerLink="/contact" class="cta-btn cta-btn-outline">
              <span>Contact Us</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class CtaComponent {}
