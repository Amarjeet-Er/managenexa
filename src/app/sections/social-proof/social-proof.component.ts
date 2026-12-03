import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

interface IndustryItem {
  id: string;
  name: string;
  badge: string;
  description: string;
  modules: string[];
  solutionTab: string;
  icon: 'briefcase' | 'bag' | 'cap' | 'heart' | 'factory' | 'users';
}

@Component({
  selector: 'app-social-proof',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section id="solutions" class="mn-social-proof">
      <div class="mn-sp-container">
        <div class="mn-section-header" style="margin-bottom: 24px;">
          <span class="mn-section-badge">Organization Types</span>
          <h2 class="mn-section-title">Choose Your Organization Workspace</h2>
          <p class="mn-section-subtitle">
            Select an organization type to preview its dedicated modules, roles, and workflows.
          </p>
        </div>
        <div class="mn-industries-grid" role="tablist" aria-label="Organization Types">
          @for (item of industries; track item.id) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="selectedIndustry.id === item.id"
              class="mn-industry-pill"
              [class.is-active]="selectedIndustry.id === item.id"
              (click)="selectedIndustry = item"
            >
              <span class="mn-industry-icon" aria-hidden="true">
                <!-- Briefcase -->
                @if (item.icon === 'briefcase') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <rect x="2.5" y="6" width="15" height="10.5" rx="2" stroke="currentColor" stroke-width="1.6" />
                    <path
                      d="M7 6V4.5C7 3.67 7.67 3 8.5 3H11.5C12.33 3 13 3.67 13 4.5V6"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                    <path d="M2.5 10.5H17.5" stroke="currentColor" stroke-width="1.6" />
                  </svg>
                }

                <!-- Shopping Bag -->
                @if (item.icon === 'bag') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <path
                      d="M4.5 7H15.5L16.5 16.5H3.5L4.5 7Z"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M7 7V5.5C7 3.84 8.34 2.5 10 2.5C11.66 2.5 13 3.84 13 5.5V7"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                  </svg>
                }

                <!-- Graduation Cap -->
                @if (item.icon === 'cap') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <path
                      d="M10 3.5L17.5 7.2L10 11L2.5 7.2L10 3.5Z"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M5.5 9V13.5C5.5 14.9 7.5 16 10 16C12.5 16 14.5 14.9 14.5 13.5V9"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                    <path d="M17.5 7.5V12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                  </svg>
                }

                <!-- Healthcare / Heart -->
                @if (item.icon === 'heart') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <path
                      d="M10 16.5C10 16.5 3.2 12.2 3.2 7.2C3.2 5.1 4.9 3.5 6.9 3.5C8.2 3.5 9.3 4.2 10 5.2C10.7 4.2 11.8 3.5 13.1 3.5C15.1 3.5 16.8 5.1 16.8 7.2C16.8 12.2 10 16.5 10 16.5Z"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linejoin="round"
                    />
                    <path d="M10 7.2V11.2M8 9.2H12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                  </svg>
                }

                <!-- Manufacturing / Gear -->
                @if (item.icon === 'factory') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="2.8" stroke="currentColor" stroke-width="1.6" />
                    <path
                      d="M10 2.8V4.4M10 15.6V17.2M2.8 10H4.4M15.6 10H17.2M4.9 4.9L6 6M14 14L15.1 15.1M15.1 4.9L14 6M6 14L4.9 15.1"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                  </svg>
                }

                <!-- Professional Services / Users -->
                @if (item.icon === 'users') {
                  <svg viewBox="0 0 20 20" fill="none">
                    <circle cx="7.5" cy="6.5" r="2.6" stroke="currentColor" stroke-width="1.6" />
                    <path
                      d="M2.8 15.8C2.8 13.2 4.9 11.5 7.5 11.5C10.1 11.5 12.2 13.2 12.2 15.8"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                    />
                    <circle cx="14" cy="7.2" r="2" stroke="currentColor" stroke-width="1.5" />
                    <path
                      d="M13.5 11.8C15.5 12.1 17.2 13.5 17.2 15.8"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                    />
                  </svg>
                }
              </span>

              <span class="mn-industry-name">{{ item.name }}</span>
            </button>
          }
        </div>

        <div class="mn-sp-detail-card" role="tabpanel">
          <div class="mn-sp-detail-info">
            <span class="mn-sp-detail-badge">{{ selectedIndustry.badge }}</span>
            <h3 class="mn-sp-detail-title">{{ selectedIndustry.name }} Management</h3>
            <p class="mn-sp-detail-desc">{{ selectedIndustry.description }}</p>
            <div class="mn-sp-modules">
              @for (mod of selectedIndustry.modules; track mod) {
                <span class="mn-sp-mod-chip">{{ mod }}</span>
              }
            </div>
          </div>
          <div class="mn-sp-detail-actions">
            <a routerLink="/signup" class="mn-sp-btn-primary">Get Started &rarr;</a>
            <a routerLink="/solutions" [queryParams]="{ tab: selectedIndustry.solutionTab }" class="mn-sp-btn-outline">
              Explore Solutions
            </a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class SocialProofComponent {
  readonly industries: IndustryItem[] = [
    {
      id: 'hospital',
      name: 'Healthcare & Hospital',
      badge: '20 Facility Types Supported',
      description:
        'Complete hospital & clinic operations: patient MRN, doctor slot booking with daily token caps, OPD/IPD/Emergency/ICU, OT, FEFO pharmacy, LIS/RIS diagnostics & billing.',
      modules: ['Patients & MRN', 'Appointments & Tokens', 'OPD / Emergency / ICU', 'IPD & Wards', 'FEFO Pharmacy', 'Lab & Radiology', 'Billing & TPA'],
      solutionTab: 'healthcare',
      icon: 'heart',
    },
    {
      id: 'business',
      name: 'Retail & Commerce',
      badge: '17 Store & Shop Types',
      description:
        'Fast POS billing, barcode/SKU inventory tracking, supplier purchase orders, customer credit & loyalty, returns, expenses, and cash register sessions.',
      modules: ['POS Fast Billing', 'Products & Inventory', 'Suppliers & POs', 'Customers & Loyalty', 'Sales & Returns', 'Expenses & Cash'],
      solutionTab: 'retail',
      icon: 'bag',
    },
    {
      id: 'education',
      name: 'Education',
      badge: 'Schools • Colleges • Coaching',
      description:
        'Manage classes, batches, faculty, student admissions, attendance, timetables, online/offline exams, assignments, library, and fee billing.',
      modules: ['Classes & Students', 'Attendance', 'Exams & Results', 'Fees & Billing', 'Timetable & Library', 'Parent Portal'],
      solutionTab: 'education',
      icon: 'cap',
    },
    {
      id: 'company',
      name: 'Company',
      badge: 'Corporate & IT',
      description:
        'Streamline HR, employee directories, multi-branch teams, departments, role-based access control, approvals, and operational reporting.',
      modules: ['Employees & HR', 'Departments', 'Multi-Branch', 'Roles & RBAC', 'Approvals & Audit'],
      solutionTab: 'corporate',
      icon: 'briefcase',
    },
    {
      id: 'factory',
      name: 'Factory',
      badge: 'Manufacturing & Plants',
      description:
        'Coordinate shift rosters, floor supervisors, worker attendance, production units, stock tracking, and multi-plant operations.',
      modules: ['Shifts & Workers', 'Production Units', 'Plant Inventory', 'Attendance', 'Safety & Ops Logs'],
      solutionTab: 'manufacturing',
      icon: 'factory',
    },
    {
      id: 'other',
      name: 'Other',
      badge: 'NGOs • Trusts • Custom',
      description:
        'Adaptable organization structure with custom roles, branches, departments, member directories, notifications, and audit logs.',
      modules: ['Custom Roles', 'Branches & Wings', 'Member Directory', 'Notifications', 'Audit History'],
      solutionTab: 'corporate',
      icon: 'users',
    },
  ];

  selectedIndustry: IndustryItem = this.industries[0];
}
