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
          <h2 class="section-title">Industry-Ready Plans for Every Organization</h2>
          <p class="section-subtitle">
            Start free with your exact industry workspace — dedicated modules, role portals, and multi-branch control with zero hidden charges.
          </p>
        </div>

        <!-- Three Named Workspace Plans (Middle Card Recommended) -->
        <div class="pricing-grid">
          @for (plan of plans; track plan.id) {
            <article class="pricing-card" [class.featured-card]="plan.featured">
              @if (plan.featured) {
                <div class="featured-badge">Recommended</div>
              }

              <div class="card-icon-wrap" [style.background]="plan.iconBg" [style.color]="plan.iconColor">
                @if (plan.icon === 'starter') {
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                    <path d="M2 12l10 5 10-5" />
                  </svg>
                }
                @if (plan.icon === 'growth') {
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                    <polyline points="16 7 22 7 22 13" />
                  </svg>
                }
                @if (plan.icon === 'enterprise') {
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                    <path d="M9 22v-4h6v4" />
                    <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                  </svg>
                }
              </div>

              <div class="card-header">
                <h3 class="plan-name">{{ plan.name }}</h3>
                <p class="plan-subtitle">{{ plan.subtitle }}</p>
              </div>

              <div class="price-block">
                <span class="price-value">{{ plan.badgeValue }}</span>
                <span class="price-label">{{ plan.priceLabel }}</span>
              </div>

              <div class="features-divider">
                <span class="features-heading">Features</span>
              </div>

              <ul class="features-list">
                @for (feature of plan.features; track feature.label) {
                  <li class="feature-item" [class.feature-excluded]="!feature.included">
                    @if (feature.included) {
                      <svg class="check-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <circle cx="10" cy="10" r="9" fill="rgba(16, 185, 129, 0.12)" />
                        <path d="M6.5 10.2L8.9 12.6L13.8 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    } @else {
                      <svg class="cross-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <circle cx="10" cy="10" r="9" fill="rgba(239, 68, 68, 0.1)" />
                        <path d="M7.2 7.2L12.8 12.8M12.8 7.2L7.2 12.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
                      </svg>
                    }
                    <span>{{ feature.label }}</span>
                  </li>
                }
              </ul>

              <div class="card-footer">
                <a [routerLink]="plan.ctaRoute" class="cta-btn" [class.cta-primary]="plan.featured" [class.cta-secondary]="!plan.featured">
                  {{ plan.ctaLabel }}
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </a>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class PricingComponent {
  readonly plans = [
    {
      id: 'starter',
      name: 'Starter',
      subtitle: 'For Single-Location Teams & Clinics',
      badgeValue: '₹0 / Free',
      priceLabel: 'Single Branch • All 6+ organization types',
      icon: 'starter' as const,
      iconBg: 'rgba(0, 119, 255, 0.1)',
      iconColor: '#0077ff',
      featured: false,
      ctaRoute: '/signup',
      ctaLabel: 'Start Starter Plan',
      features: [
        { label: 'Healthcare & Hospital (OPD, IPD, Pharmacy, Lab)', included: true },
        { label: 'Retail & Commerce (POS, Stock, Suppliers, PO)', included: true },
        { label: 'Education (Classes, Exams, Fees, Students)', included: true },
        { label: 'Company, Factory & Other (HR, Payroll, Ops)', included: true },
        { label: 'Role-Based Access Control (RBAC)', included: true },
        { label: 'Multi-Branch & Department Management', included: false },
        { label: 'Cross-Branch Live Analytics & Reports', included: false },
        { label: 'Unlimited Branches, APIs & 24/7 Support', included: false },
      ],
    },
    {
      id: 'growth',
      name: 'Growth',
      subtitle: 'For Growing Multi-Branch Organizations',
      badgeValue: '₹0 / Free',
      priceLabel: 'Multi-Branch • Full industry suite + RBAC',
      icon: 'growth' as const,
      iconBg: 'rgba(109, 40, 217, 0.1)',
      iconColor: '#6d28d9',
      featured: true,
      ctaRoute: '/signup',
      ctaLabel: 'Get Started Now',
      features: [
        { label: 'Healthcare & Hospital (OPD, IPD, Pharmacy, Lab)', included: true },
        { label: 'Retail & Commerce (POS, Stock, Suppliers, PO)', included: true },
        { label: 'Education (Classes, Exams, Fees, Students)', included: true },
        { label: 'Company, Factory & Other (HR, Payroll, Ops)', included: true },
        { label: 'Role-Based Access Control (RBAC)', included: true },
        { label: 'Multi-Branch & Department Management', included: true },
        { label: 'Cross-Branch Live Analytics & Reports', included: true },
        { label: 'Unlimited Branches, APIs & 24/7 Support', included: false },
      ],
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      subtitle: 'For Large Groups, Chains & Factories',
      badgeValue: 'Free Setup',
      priceLabel: 'Custom Scale • Unlimited branches & APIs',
      icon: 'enterprise' as const,
      iconBg: 'rgba(16, 185, 129, 0.1)',
      iconColor: '#059669',
      featured: false,
      ctaRoute: '/contact',
      ctaLabel: 'Contact Us',
      features: [
        { label: 'Healthcare & Hospital (OPD, IPD, Pharmacy, Lab)', included: true },
        { label: 'Retail & Commerce (POS, Stock, Suppliers, PO)', included: true },
        { label: 'Education (Classes, Exams, Fees, Students)', included: true },
        { label: 'Company, Factory & Other (HR, Payroll, Ops)', included: true },
        { label: 'Role-Based Access Control (RBAC)', included: true },
        { label: 'Multi-Branch & Department Management', included: true },
        { label: 'Cross-Branch Live Analytics & Reports', included: true },
        { label: 'Unlimited Branches, APIs & 24/7 Support', included: true },
      ],
    },
  ];
}
