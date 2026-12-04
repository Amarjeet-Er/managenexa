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
      description: 'Run daily operations, billing, staff, and records in one unified workspace without switching apps.',
      icon: 'layers',
      accentColor: '#0077FF',
      softBg: 'rgba(0, 119, 255, 0.1)',
    },
    {
      title: 'Industry-Aware Architecture',
      description: 'Tailored modules for Healthcare & Hospital, Retail & Commerce, Education, Company, Factory & Other.',
      icon: 'globe',
      accentColor: '#6D28D9',
      softBg: 'rgba(109, 40, 217, 0.1)',
    },
    {
      title: 'Easy-to-Use Interface',
      description: 'Clean, modern workflows designed so your team can get started in minutes with minimal training.',
      icon: 'smile',
      accentColor: '#10B981',
      softBg: 'rgba(16, 185, 129, 0.1)',
    },
    {
      title: 'Centralized Management',
      description: 'Monitor appointments, POS sales, inventory, attendance, and approvals from one command center.',
      icon: 'target',
      accentColor: '#0077FF',
      softBg: 'rgba(0, 119, 255, 0.1)',
    },
    {
      title: 'Role-Based Access (RBAC)',
      description: 'Separate secure portals and granular permissions for Owners, Admins, Staff, Doctors, Patients & Students.',
      icon: 'shield',
      accentColor: '#F97316',
      softBg: 'rgba(249, 115, 22, 0.12)',
    },
    {
      title: 'Multi-Branch Support',
      description: 'Manage a single location or dozens of branches and departments effortlessly under one roof.',
      icon: 'git-branch',
      accentColor: '#06B6D4',
      softBg: 'rgba(6, 182, 212, 0.1)',
    },
    {
      title: 'Real-Time Insights',
      description: 'Live PostgreSQL dashboards, financial summaries, and operational reports for faster decisions.',
      icon: 'zap',
      accentColor: '#7C3AED',
      softBg: 'rgba(124, 58, 237, 0.1)',
    },
    {
      title: 'Scalable Performance',
      description: 'Built to grow smoothly with your organization from 10 users to 10,000+ active members.',
      icon: 'trending-up',
      accentColor: '#0055CC',
      softBg: 'rgba(0, 85, 204, 0.1)',
    },
    {
      title: 'Strict Tenant Security',
      description: 'Organization-level data isolation, encrypted auth, and full audit logs protect every record.',
      icon: 'lock',
      accentColor: '#071649',
      softBg: 'rgba(7, 22, 73, 0.08)',
    },
  ];
}
