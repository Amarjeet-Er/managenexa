import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section id="pricing" class="pricing-section">
      <div class="pricing-container">
        <div class="section-header">
          <span class="section-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
              <line x1="7" y1="7" x2="7.01" y2="7" />
            </svg>
            Pricing
          </span>
          <h2 class="section-title">Completely Free. No Hidden Charges.</h2>
          <p class="section-subtitle">
            ManageNexa is free for all organizations. Access every feature without any subscription fees or hidden costs.
          </p>
        </div>

        <!-- Free Highlight Banner -->
        <div class="free-banner">
          <div class="free-banner-glow" aria-hidden="true"></div>
          <div class="free-banner-content">
            <div class="free-price-wrap">
              <span class="free-currency">₹</span>
              <span class="free-amount">0</span>
              <span class="free-period">/ forever</span>
            </div>
            <p class="free-tagline">Free for every organization. No credit card required.</p>
          </div>
        </div>

        <!-- Three Plan Cards (all free) -->
        <div class="pricing-grid">
          @for (plan of plans; track plan.id) {
            <article class="pricing-card" [class.featured-card]="plan.featured">
              @if (plan.featured) {
                <div class="featured-badge">Recommended</div>
              }

              <div class="card-icon-wrap" [style.background]="plan.iconBg">
                @if (plan.icon === 'rocket') {
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                    <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
                    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
                    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
                  </svg>
                }
                @if (plan.icon === 'building') {
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                    <path d="M9 22v-4h6v4" />
                    <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                  </svg>
                }
                @if (plan.icon === 'globe') {
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                }
              </div>

              <div class="card-header">
                <h3 class="plan-name">{{ plan.name }}</h3>
                <p class="plan-subtitle">{{ plan.subtitle }}</p>
              </div>

              <div class="price-block">
                <span class="price-value">Free</span>
                <span class="price-label">{{ plan.priceLabel }}</span>
              </div>

              <ul class="features-list">
                @for (feature of plan.features; track feature) {
                  <li class="feature-item">
                    <svg class="check-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <circle cx="10" cy="10" r="9" fill="rgba(16, 185, 129, 0.12)" />
                      <path d="M6.5 10.2L8.9 12.6L13.8 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span>{{ feature }}</span>
                  </li>
                }
              </ul>

              <div class="card-footer">
                <a [routerLink]="plan.id === 'enterprise' ? '/contact' : '/home'" class="cta-btn" [class.cta-primary]="plan.featured" [class.cta-secondary]="!plan.featured">
                  {{ plan.ctaLabel }}
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </a>
              </div>
            </article>
          }
        </div>

        <!-- Bottom Note -->
        <div class="pricing-note">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <p>All features are completely free. No trials, no subscriptions, no credit card required. Start managing your organization today.</p>
        </div>
      </div>
    </section>
  `,
})
export class PricingComponent {
  readonly plans = [
    {
      id: 'individual',
      name: 'Individual',
      subtitle: 'For small organizations and startups',
      priceLabel: 'No cost, no limits',
      icon: 'rocket' as const,
      iconBg: 'rgba(37, 99, 235, 0.1)',
      featured: false,
      ctaLabel: 'Get Started Free',
      features: [
        'Unlimited users',
        'Employee management',
        'Attendance tracking',
        'Basic reports & analytics',
        'Single branch',
        'Email support',
      ],
    },
    {
      id: 'organization',
      name: 'Organization',
      subtitle: 'For growing businesses and institutions',
      priceLabel: 'Everything included, free',
      icon: 'building' as const,
      iconBg: 'rgba(79, 70, 229, 0.1)',
      featured: true,
      ctaLabel: 'Get Started Free',
      features: [
        'Everything in Individual',
        'Student & employee management',
        'Payroll & fee management',
        'Inventory management',
        'Advanced reports & analytics',
        'Multi-branch support',
        'Role & permission management',
        'Priority support',
      ],
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      subtitle: 'For large-scale organizations',
      priceLabel: 'Free with premium support',
      icon: 'globe' as const,
      iconBg: 'rgba(16, 185, 129, 0.1)',
      featured: false,
      ctaLabel: 'Contact Us',
      features: [
        'Everything in Organization',
        'Multi-organization support',
        'Unlimited branches',
        'Advanced security & SSO',
        'Dedicated account manager',
        'Custom integrations',
        'On-premise deployment option',
      ],
    },
  ];
}
