import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

type BenefitIcon = 'layers' | 'globe' | 'smile' | 'target' | 'shield' | 'git-branch' | 'zap' | 'trending-up' | 'lock';

interface BenefitCard {
  title: string;
  description: string;
  icon: BenefitIcon;
  accentColor: string;
  softBg: string;
}

@Component({
  selector: 'app-why-choose',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="why-choose" class="wc-section" aria-labelledby="wc-heading">
      <div class="wc-container">
        <header class="wc-header">
          <span class="wc-badge">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polygon
                points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
              />
            </svg>
            Why ManageZio
          </span>
          <h2 id="wc-heading" class="wc-title">Why Choose ManageZio?</h2>
          <p class="wc-subtitle">
            Built for clarity, speed, and control—giving every organization the unified tools needed to operate smarter
            and scale confidently.
          </p>
        </header>

        <div class="wc-grid">
          <article
            *ngFor="let benefit of benefits"
            class="wc-card"
            [style.--wc-accent]="benefit.accentColor"
            [style.--wc-soft-bg]="benefit.softBg"
          >
            <div class="wc-icon-wrap" aria-hidden="true">
              <!-- Layers -->
              <svg
                *ngIf="benefit.icon === 'layers'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>

              <!-- Globe -->
              <svg
                *ngIf="benefit.icon === 'globe'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>

              <!-- Smile -->
              <svg
                *ngIf="benefit.icon === 'smile'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9.01" y2="9" />
                <line x1="15" y1="9" x2="15.01" y2="9" />
              </svg>

              <!-- Target -->
              <svg
                *ngIf="benefit.icon === 'target'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
              </svg>

              <!-- Shield -->
              <svg
                *ngIf="benefit.icon === 'shield'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <polyline points="9 12 11 14 15 10" />
              </svg>

              <!-- Git Branch -->
              <svg
                *ngIf="benefit.icon === 'git-branch'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="6" y1="3" x2="6" y2="15" />
                <circle cx="18" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <path d="M18 9a9 9 0 0 1-9 9" />
              </svg>

              <!-- Zap -->
              <svg
                *ngIf="benefit.icon === 'zap'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>

              <!-- Trending Up -->
              <svg
                *ngIf="benefit.icon === 'trending-up'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                <polyline points="17 6 23 6 23 12" />
              </svg>

              <!-- Lock -->
              <svg
                *ngIf="benefit.icon === 'lock'"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>

            <div class="wc-card-content">
              <h3 class="wc-card-title">{{ benefit.title }}</h3>
              <p class="wc-card-desc">{{ benefit.description }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  `,
})
export class WhyChooseComponent {
  readonly benefits: BenefitCard[] = [
    {
      title: 'All-in-One Platform',
      description: 'Everything you need in a single platform. No switching between tools.',
      icon: 'layers',
      accentColor: '#0077FF',
      softBg: 'rgba(37, 99, 235, 0.1)',
    },
    {
      title: 'Multiple Industry Support',
      description: 'Purpose-built for companies, schools, hospitals, shops, and more.',
      icon: 'globe',
      accentColor: '#8B5CF6',
      softBg: 'rgba(139, 92, 246, 0.1)',
    },
    {
      title: 'Easy-to-Use Interface',
      description: 'Intuitive design that requires minimal training to get started.',
      icon: 'smile',
      accentColor: '#10B981',
      softBg: 'rgba(16, 185, 129, 0.1)',
    },
    {
      title: 'Centralized Management',
      description: 'Manage all operations from one unified dashboard.',
      icon: 'target',
      accentColor: '#3B82F6',
      softBg: 'rgba(59, 130, 246, 0.1)',
    },
    {
      title: 'Role-Based Access',
      description: 'Control who sees what with granular permissions.',
      icon: 'shield',
      accentColor: '#F59E0B',
      softBg: 'rgba(245, 158, 11, 0.12)',
    },
    {
      title: 'Multi-Branch Support',
      description: 'Manage multiple locations and branches effortlessly.',
      icon: 'git-branch',
      accentColor: '#06B6D4',
      softBg: 'rgba(6, 182, 212, 0.1)',
    },
    {
      title: 'Real-Time Insights',
      description: 'Live analytics and reports for data-driven decisions.',
      icon: 'zap',
      accentColor: '#EC4899',
      softBg: 'rgba(236, 72, 153, 0.1)',
    },
    {
      title: 'Scalable Solutions',
      description: 'Grows with your organization, from 10 to 10,000+ users.',
      icon: 'trending-up',
      accentColor: '#4F46E5',
      softBg: 'rgba(79, 70, 229, 0.1)',
    },
    {
      title: 'Secure User Experience',
      description: 'Enterprise-grade security protecting your data.',
      icon: 'lock',
      accentColor: '#071649',
      softBg: 'rgba(15, 27, 76, 0.08)',
    },
  ];
}
