import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

export interface IndustryItem {
  id: string;
  title: string;
  tag: string;
  description: string;
  icon: 'briefcase' | 'shopping-cart' | 'book-open' | 'graduation-cap' | 'users' | 'settings' | 'heart-pulse' | 'grid';
  accentColor: string;
  gradient: string;
  solutionTab: string;
  previewStat: string;
  previewLabel: string;
}

@Component({
  selector: 'app-industries',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section id="industries" class="industries-section">
      <div class="mn-container">
        <div class="mn-section-header">
          <span class="mn-section-badge">Industries</span>
          <h2 class="mn-section-title">Built for Every Type of Organization</h2>
          <p class="mn-section-subtitle">
            Tailored workflows and unified operations designed to adapt seamlessly to your organization's structure and
            daily processes.
          </p>
        </div>

        <div class="industries-grid">
          @for (item of industries; track item.id) {
            <article class="industry-card">
              <!-- Industry Visual Banner (Crisp SaaS UI Card Preview, zero broken stock images) -->
              <div class="card-media" [style.background]="item.gradient">
                <div class="card-media-grid" aria-hidden="true"></div>
                <div class="card-media-pill">
                  <span>{{ item.tag }}</span>
                </div>
                <div class="card-media-preview" aria-hidden="true">
                  <div class="preview-stat-val">{{ item.previewStat }}</div>
                  <div class="preview-stat-lbl">{{ item.previewLabel }}</div>
                  <div class="preview-bars">
                    <span style="width: 78%"></span>
                    <span style="width: 56%"></span>
                    <span style="width: 92%"></span>
                  </div>
                </div>
              </div>

              <div class="card-body">
                <div class="card-icon" [ngStyle]="{ 'background-color': item.accentColor }" aria-hidden="true">
                  @switch (item.icon) {
                    @case ('briefcase') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                      </svg>
                    }
                    @case ('shopping-cart') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="9" cy="21" r="1" />
                        <circle cx="20" cy="21" r="1" />
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                      </svg>
                    }
                    @case ('book-open') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                      </svg>
                    }
                    @case ('graduation-cap') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                        <path d="M6 12v5c3 3 9 3 12 0v-5" />
                      </svg>
                    }
                    @case ('users') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    }
                    @case ('settings') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                    }
                    @case ('heart-pulse') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                        <path d="M3.22 12H9.5l1.5-3 2 6 1.5-3h5.27" />
                      </svg>
                    }
                    @case ('grid') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="14" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                      </svg>
                    }
                  }
                </div>

                <h3 class="card-title">{{ item.title }}</h3>
                <p class="card-description">{{ item.description }}</p>

                <a routerLink="/solutions" [queryParams]="{ tab: item.solutionTab }" class="explore-link">
                  Explore More <span class="arrow" aria-hidden="true">→</span>
                </a>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class IndustriesComponent {
  readonly industries: IndustryItem[] = [
    {
      id: 'company',
      title: 'Company Management',
      tag: 'Corporate',
      description: 'Manage employees, HR operations, departments, payroll, attendance, and business activities.',
      icon: 'briefcase',
      accentColor: '#2563EB',
      gradient: 'linear-gradient(135deg, #0F1B4C 0%, #2563EB 100%)',
      solutionTab: 'corporate',
      previewStat: 'HR & Payroll',
      previewLabel: 'Automated Operations',
    },
    {
      id: 'shop',
      title: 'Shop Management',
      tag: 'Retail',
      description: 'Manage inventory, products, billing, sales, customers, and daily shop operations.',
      icon: 'shopping-cart',
      accentColor: '#0EA5E9',
      gradient: 'linear-gradient(135deg, #0C4A6E 0%, #0EA5E9 100%)',
      solutionTab: 'retail',
      previewStat: 'POS & Stock',
      previewLabel: 'Real-Time Inventory',
    },
    {
      id: 'school',
      title: 'School Management',
      tag: 'K-12',
      description: 'Manage students, teachers, classes, attendance, fees, examinations, and parents.',
      icon: 'book-open',
      accentColor: '#10B981',
      gradient: 'linear-gradient(135deg, #064E3B 0%, #10B981 100%)',
      solutionTab: 'education',
      previewStat: 'Campus Sync',
      previewLabel: 'Students & Parents',
    },
    {
      id: 'college',
      title: 'College Management',
      tag: 'Higher Ed',
      description: 'Manage departments, faculty, students, admissions, courses, examinations, and academic activities.',
      icon: 'graduation-cap',
      accentColor: '#4F46E5',
      gradient: 'linear-gradient(135deg, #1E1B4B 0%, #4F46E5 100%)',
      solutionTab: 'education',
      previewStat: 'Departments',
      previewLabel: 'Courses & Exams',
    },
    {
      id: 'coaching',
      title: 'Coaching Institute Management',
      tag: 'Academies',
      description: 'Manage batches, students, teachers, fees, attendance, and examinations.',
      icon: 'users',
      accentColor: '#8B5CF6',
      gradient: 'linear-gradient(135deg, #3B0764 0%, #8B5CF6 100%)',
      solutionTab: 'coaching',
      previewStat: 'Batch Flow',
      previewLabel: 'Tests & Fee Plans',
    },
    {
      id: 'factory',
      title: 'Factory Management',
      tag: 'Manufacturing',
      description: 'Manage workers, production, inventory, departments, attendance, and operations.',
      icon: 'settings',
      accentColor: '#F59E0B',
      gradient: 'linear-gradient(135deg, #78350F 0%, #D97706 100%)',
      solutionTab: 'manufacturing',
      previewStat: '24/7 Shifts',
      previewLabel: 'Workers & Stock',
    },
    {
      id: 'hospital',
      title: 'Hospital Management',
      tag: 'Healthcare',
      description: 'Manage patients, doctors, appointments, staff, billing, and daily operations.',
      icon: 'heart-pulse',
      accentColor: '#EF4444',
      gradient: 'linear-gradient(135deg, #7F1D1D 0%, #EF4444 100%)',
      solutionTab: 'healthcare',
      previewStat: 'Care Ops',
      previewLabel: 'Patients & Rosters',
    },
    {
      id: 'other',
      title: 'Other Organizations',
      tag: 'Custom',
      description: 'Flexible management solutions for different business types and organizations.',
      icon: 'grid',
      accentColor: '#1E293B',
      gradient: 'linear-gradient(135deg, #0F172A 0%, #334155 100%)',
      solutionTab: 'corporate',
      previewStat: 'Modular',
      previewLabel: 'Adaptable Workflows',
    },
  ];
}
