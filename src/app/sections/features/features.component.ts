import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

export interface FeatureItem {
  title: string;
  description: string;
  icon:
    | 'people'
    | 'graduation'
    | 'calendar-check'
    | 'dollar'
    | 'calendar-off'
    | 'package'
    | 'credit-card'
    | 'users'
    | 'shield'
    | 'building'
    | 'bar-chart'
    | 'trending-up'
    | 'check-square'
    | 'file-text'
    | 'bell'
    | 'activity';
  color: string;
  bgColor: string;
}

@Component({
  selector: 'app-features',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="features" class="features-section">
      <div class="mn-container">
        <div class="mn-section-header">
          <span class="mn-section-badge">Features</span>
          <h2 class="mn-section-title">Everything You Need to Run Your Organization</h2>
          <p class="mn-section-subtitle">
            Modular, intuitive tools designed to streamline daily workflows, automate records, and keep every department
            aligned.
          </p>
        </div>

        <div class="features-grid">
          @for (feature of features; track feature.title) {
            <article class="feature-card" [style.--feature-color]="feature.color">
              <div
                class="feature-icon"
                [ngStyle]="{ 'background-color': feature.bgColor, color: feature.color }"
                aria-hidden="true"
              >
                @switch (feature.icon) {
                  @case ('people') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  }
                  @case ('graduation') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                      <path d="M6 12v5c3 3 9 3 12 0v-5" />
                    </svg>
                  }
                  @case ('calendar-check') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                      <path d="m9 16 2 2 4-4" />
                    </svg>
                  }
                  @case ('dollar') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <line x1="12" y1="1" x2="12" y2="23" />
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                    </svg>
                  }
                  @case ('calendar-off') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                      <line x1="10" y1="14" x2="14" y2="18" />
                      <line x1="14" y1="14" x2="10" y2="18" />
                    </svg>
                  }
                  @case ('package') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path
                        d="m7.5 4.27 9 5.15M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
                      />
                      <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
                    </svg>
                  }
                  @case ('credit-card') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                      <line x1="1" y1="10" x2="23" y2="10" />
                    </svg>
                  }
                  @case ('users') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <circle cx="19" cy="8" r="3" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.85" />
                    </svg>
                  }
                  @case ('shield') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  }
                  @case ('building') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                      <path d="M9 22v-4h6v4" />
                      <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                    </svg>
                  }
                  @case ('bar-chart') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <line x1="18" y1="20" x2="18" y2="10" />
                      <line x1="12" y1="20" x2="12" y2="4" />
                      <line x1="6" y1="20" x2="6" y2="14" />
                    </svg>
                  }
                  @case ('trending-up') {
                    <svg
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
                  }
                  @case ('check-square') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <polyline points="9 11 12 14 22 4" />
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                  }
                  @case ('file-text') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <line x1="10" y1="9" x2="8" y2="9" />
                    </svg>
                  }
                  @case ('bell') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                  }
                  @case ('activity') {
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                    </svg>
                  }
                }
              </div>

              <h3 class="feature-title">{{ feature.title }}</h3>
              <p class="feature-description">{{ feature.description }}</p>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class FeaturesComponent {
  readonly features: FeatureItem[] = [
    {
      title: 'Employee Management',
      description: 'Centralize staff profiles, onboarding, departments, and HR records in one place.',
      icon: 'people',
      color: '#0077FF',
      bgColor: 'rgba(37, 99, 235, 0.1)',
    },
    {
      title: 'Student Management',
      description: 'Track admissions, academic profiles, class assignments, and student progress.',
      icon: 'graduation',
      color: '#4F46E5',
      bgColor: 'rgba(79, 70, 229, 0.1)',
    },
    {
      title: 'Attendance Management',
      description: 'Automate daily attendance logs, shift tracking, and real-time presence reports.',
      icon: 'calendar-check',
      color: '#10B981',
      bgColor: 'rgba(16, 185, 129, 0.1)',
    },
    {
      title: 'Payroll Management',
      description: 'Calculate salaries, deductions, and bonuses while generating payslips effortlessly.',
      icon: 'dollar',
      color: '#059669',
      bgColor: 'rgba(5, 150, 105, 0.1)',
    },
    {
      title: 'Leave Management',
      description: 'Streamline time-off requests, approval workflows, and live leave balance tracking.',
      icon: 'calendar-off',
      color: '#F59E0B',
      bgColor: 'rgba(245, 158, 11, 0.1)',
    },
    {
      title: 'Inventory Management',
      description: 'Monitor stock levels, suppliers, purchase orders, and automated low-stock alerts.',
      icon: 'package',
      color: '#8B5CF6',
      bgColor: 'rgba(139, 92, 246, 0.1)',
    },
    {
      title: 'Fee Management',
      description: 'Automate fee invoicing, online collections, due reminders, and digital receipts.',
      icon: 'credit-card',
      color: '#EC4899',
      bgColor: 'rgba(236, 72, 153, 0.1)',
    },
    {
      title: 'Customer Management',
      description: 'Organize client details, interaction history, and follow-ups to boost retention.',
      icon: 'users',
      color: '#06B6D4',
      bgColor: 'rgba(6, 182, 212, 0.1)',
    },
    {
      title: 'Role & Permission Management',
      description: 'Protect sensitive data with granular role-based access control across teams.',
      icon: 'shield',
      color: '#EF4444',
      bgColor: 'rgba(239, 68, 68, 0.1)',
    },
    {
      title: 'Branch Management',
      description: 'Oversee multiple offices, campuses, or retail locations from a single dashboard.',
      icon: 'building',
      color: '#071649',
      bgColor: 'rgba(15, 27, 76, 0.1)',
    },
    {
      title: 'Reports & Analytics',
      description: 'Turn operational data into actionable KPIs and exportable custom reports.',
      icon: 'bar-chart',
      color: '#0077FF',
      bgColor: 'rgba(37, 99, 235, 0.1)',
    },
    {
      title: 'Financial Management',
      description: 'Track revenue, expenses, budgets, and cash flow with complete accuracy.',
      icon: 'trending-up',
      color: '#10B981',
      bgColor: 'rgba(16, 185, 129, 0.1)',
    },
    {
      title: 'Task Management',
      description: 'Assign tasks, set deadlines, and monitor team milestones in real time.',
      icon: 'check-square',
      color: '#D97706',
      bgColor: 'rgba(217, 119, 6, 0.1)',
    },
    {
      title: 'Document Management',
      description: 'Store, organize, and securely share contracts, records, and official files.',
      icon: 'file-text',
      color: '#475569',
      bgColor: 'rgba(71, 85, 105, 0.1)',
    },
    {
      title: 'Notification Management',
      description: 'Deliver instant alerts and announcements across email, SMS, and in-app feeds.',
      icon: 'bell',
      color: '#7C3AED',
      bgColor: 'rgba(124, 58, 237, 0.1)',
    },
    {
      title: 'Performance Tracking',
      description: 'Evaluate goals, appraisals, and productivity metrics with structured reviews.',
      icon: 'activity',
      color: '#F43F5E',
      bgColor: 'rgba(244, 63, 94, 0.1)',
    },
  ];
}
