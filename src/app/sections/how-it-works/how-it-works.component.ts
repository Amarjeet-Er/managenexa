import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface ProcessStep {
  number: string;
  title: string;
  description: string;
  icon: 'building' | 'settings' | 'user-plus' | 'layout-dashboard';
  accentColor: string;
  accentBg: string;
  accentBorder: string;
  numberGradient: string;
}

@Component({
  selector: 'app-how-it-works',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="how-it-works" class="hiw-section" aria-labelledby="hiw-heading">
      <div class="hiw-container">
        <header class="hiw-header">
          <span class="hiw-badge">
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
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            How It Works
          </span>
          <h2 id="hiw-heading" class="hiw-title">Get Started in 4 Simple Steps</h2>
          <p class="hiw-subtitle">
            Launch your unified workspace in minutes with an intuitive onboarding flow designed for teams of every size.
          </p>
        </header>

        <div class="hiw-timeline" role="list">
          <article
            *ngFor="let step of steps; let i = index; let last = last"
            class="hiw-step"
            role="listitem"
            [style.--step-accent]="step.accentColor"
            [style.--step-bg]="step.accentBg"
            [style.--step-border]="step.accentBorder"
            [style.--step-num-gradient]="step.numberGradient"
          >
            <!-- Connecting line / arrow on desktop & left track on mobile -->
            <div *ngIf="!last" class="hiw-connector" aria-hidden="true">
              <span class="hiw-connector-line"></span>
              <span class="hiw-connector-arrow">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </span>
            </div>

            <!-- Mobile timeline node indicator -->
            <div class="hiw-mobile-node" aria-hidden="true">
              <span class="hiw-mobile-dot"></span>
              <span *ngIf="!last" class="hiw-mobile-line"></span>
            </div>

            <div class="hiw-card">
              <div class="hiw-card-top">
                <div class="hiw-icon-circle" aria-hidden="true">
                  <!-- Building Icon -->
                  <svg
                    *ngIf="step.icon === 'building'"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                    <path d="M9 22v-4h6v4" />
                    <path d="M8 6h.01" />
                    <path d="M16 6h.01" />
                    <path d="M12 6h.01" />
                    <path d="M12 10h.01" />
                    <path d="M12 14h.01" />
                    <path d="M16 10h.01" />
                    <path d="M16 14h.01" />
                    <path d="M8 10h.01" />
                    <path d="M8 14h.01" />
                  </svg>

                  <!-- Settings Icon -->
                  <svg
                    *ngIf="step.icon === 'settings'"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <circle cx="12" cy="12" r="3" />
                    <path
                      d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"
                    />
                  </svg>

                  <!-- User Plus Icon -->
                  <svg
                    *ngIf="step.icon === 'user-plus'"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="8.5" cy="7" r="4" />
                    <line x1="20" y1="8" x2="20" y2="14" />
                    <line x1="23" y1="11" x2="17" y2="11" />
                  </svg>

                  <!-- Layout Dashboard Icon -->
                  <svg
                    *ngIf="step.icon === 'layout-dashboard'"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <rect x="3" y="3" width="7" height="9" rx="1" />
                    <rect x="14" y="3" width="7" height="5" rx="1" />
                    <rect x="14" y="12" width="7" height="9" rx="1" />
                    <rect x="3" y="16" width="7" height="5" rx="1" />
                  </svg>
                </div>

                <span class="hiw-step-number" [attr.aria-label]="'Step ' + step.number">
                  {{ step.number }}
                </span>
              </div>

              <div class="hiw-card-body">
                <span class="hiw-step-label">Step {{ i + 1 }}</span>
                <h3 class="hiw-step-title">{{ step.title }}</h3>
                <p class="hiw-step-desc">{{ step.description }}</p>
              </div>

              <div class="hiw-card-accent-bar" aria-hidden="true"></div>
            </div>
          </article>
        </div>
      </div>
    </section>
  `,
})
export class HowItWorksComponent {
  readonly steps: ProcessStep[] = [
    {
      number: '01',
      title: 'Create Your Organization',
      description: 'Register your company, school, shop, college, or institution.',
      icon: 'building',
      accentColor: '#2563EB',
      accentBg: 'rgba(37, 99, 235, 0.1)',
      accentBorder: 'rgba(37, 99, 235, 0.25)',
      numberGradient: 'linear-gradient(135deg, rgba(37, 99, 235, 0.42) 0%, rgba(59, 130, 246, 0.12) 100%)',
    },
    {
      number: '02',
      title: 'Set Up Your Workspace',
      description: 'Configure your departments, branches, and organization details.',
      icon: 'settings',
      accentColor: '#8B5CF6',
      accentBg: 'rgba(139, 92, 246, 0.1)',
      accentBorder: 'rgba(139, 92, 246, 0.25)',
      numberGradient: 'linear-gradient(135deg, rgba(139, 92, 246, 0.42) 0%, rgba(37, 99, 235, 0.12) 100%)',
    },
    {
      number: '03',
      title: 'Add Your Team',
      description: 'Invite administrators, managers, employees, teachers, students, and other users.',
      icon: 'user-plus',
      accentColor: '#10B981',
      accentBg: 'rgba(16, 185, 129, 0.1)',
      accentBorder: 'rgba(16, 185, 129, 0.25)',
      numberGradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.42) 0%, rgba(59, 130, 246, 0.12) 100%)',
    },
    {
      number: '04',
      title: 'Manage Everything',
      description: 'Access your personalized dashboard and manage daily operations from one place.',
      icon: 'layout-dashboard',
      accentColor: '#F59E0B',
      accentBg: 'rgba(245, 158, 11, 0.1)',
      accentBorder: 'rgba(245, 158, 11, 0.28)',
      numberGradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.44) 0%, rgba(37, 99, 235, 0.12) 100%)',
    },
  ];
}
