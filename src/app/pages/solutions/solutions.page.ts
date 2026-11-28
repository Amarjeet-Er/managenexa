import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { HowItWorksComponent } from '../../sections/how-it-works/how-it-works.component';
import { SocialProofComponent } from '../../sections/social-proof/social-proof.component';

interface SolutionTab {
  id: string;
  label: string;
  badge: string;
  title: string;
  description: string;
  highlights: string[];
  metrics: { label: string; value: string; accent: string }[];
  modules: string[];
  rows: { name: string; meta: string; status: string; tone: 'green' | 'blue' | 'orange' }[];
}

@Component({
  selector: 'app-solutions-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SocialProofComponent, HowItWorksComponent],
  template: `
    <!-- Hero Banner -->
    <section class="mn-sol-hero">
      <div class="mn-sol-hero-bg" aria-hidden="true"></div>
      <div class="mn-sol-container">
        <span class="mn-sol-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
          </svg>
          Solutions
        </span>
        <h1 class="mn-sol-hero-title">Smart Solutions Built for Every Organization</h1>
        <p class="mn-sol-hero-subtitle">
          Select an industry solution below to explore how ManageNexa streamlines operations, teams, finances, and reporting in one unified workspace.
        </p>
        <div class="mn-sol-hero-actions">
          <a routerLink="/pricing" class="mn-sol-btn-white">Start Free Today</a>
          <a routerLink="/contact" class="mn-sol-btn-outline">Talk to Our Team</a>
        </div>
      </div>
    </section>

    <!-- Interactive Solution Tabs Section -->
    <section class="mn-sol-tabs-section" aria-label="Interactive industry solutions">
      <div class="mn-sol-container">
        <div class="mn-sol-section-head">
          <span class="mn-section-badge">Interactive Explorer</span>
          <h2 class="mn-section-title">Explore Solutions by Category</h2>
          <p class="mn-section-subtitle">
            Click any tab to inspect tailored modules, key workflows, and real-time operational metrics.
          </p>
        </div>

        <!-- Tab Buttons -->
        <div class="mn-sol-tablist" role="tablist" aria-label="Organization solution categories">
          @for (tab of solutions; track tab.id) {
            <button
              type="button"
              role="tab"
              class="mn-sol-tab-btn"
              [class.is-active]="activeTabId === tab.id"
              [attr.aria-selected]="activeTabId === tab.id"
              [attr.aria-controls]="'sol-panel-' + tab.id"
              (click)="selectTab(tab.id)"
            >
              <span class="mn-sol-tab-dot" aria-hidden="true"></span>
              <span>{{ tab.label }}</span>
            </button>
          }
        </div>

        <!-- Active Tab Panel -->
        @if (activeSolution; as sol) {
          <div
            class="mn-sol-panel"
            role="tabpanel"
            [id]="'sol-panel-' + sol.id"
          >
            <div class="mn-sol-panel-grid">
              <!-- Left Content -->
              <div class="mn-sol-panel-info">
                <span class="mn-sol-panel-badge">{{ sol.badge }}</span>
                <h3 class="mn-sol-panel-title">{{ sol.title }}</h3>
                <p class="mn-sol-panel-desc">{{ sol.description }}</p>

                <ul class="mn-sol-highlights">
                  @for (point of sol.highlights; track point) {
                    <li>
                      <span class="mn-sol-check" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      <span>{{ point }}</span>
                    </li>
                  }
                </ul>

                <div class="mn-sol-modules">
                  <span class="mn-sol-modules-label">Included Modules:</span>
                  <div class="mn-sol-module-chips">
                    @for (mod of sol.modules; track mod) {
                      <span class="mn-sol-chip">{{ mod }}</span>
                    }
                  </div>
                </div>

                <div class="mn-sol-panel-cta">
                  <a routerLink="/features" class="mn-sol-btn-primary">
                    Explore All Features
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </a>
                  <a routerLink="/contact" class="mn-sol-btn-secondary">Request Walkthrough</a>
                </div>
              </div>

              <!-- Right Visual Preview Card (Interactive UI Workspace Mockup) -->
              <div class="mn-sol-panel-visual">
                <div class="mn-sol-preview-card">
                  <div class="mn-sol-preview-topbar">
                    <div class="mn-sol-dots" aria-hidden="true">
                      <span></span><span></span><span></span>
                    </div>
                    <span class="mn-sol-preview-title">{{ sol.badge }} Workspace</span>
                    <span class="mn-sol-preview-tag">Demo Preview</span>
                  </div>

                  <div class="mn-sol-metrics-grid">
                    @for (metric of sol.metrics; track metric.label) {
                      <div class="mn-sol-metric-box">
                        <span class="mn-sol-metric-value" [style.color]="metric.accent">{{ metric.value }}</span>
                        <span class="mn-sol-metric-label">{{ metric.label }}</span>
                      </div>
                    }
                  </div>

                  <div class="mn-sol-preview-rows">
                    @for (row of sol.rows; track row.name) {
                      <div class="mn-sol-preview-row">
                        <div>
                          <div class="mn-sol-row-name">{{ row.name }}</div>
                          <div class="mn-sol-row-meta">{{ row.meta }}</div>
                        </div>
                        <span class="mn-sol-row-badge" [class]="'is-' + row.tone">{{ row.status }}</span>
                      </div>
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </section>

    <!-- Industry Pills -->
    <app-social-proof />

    <!-- 4-Step Process -->
    <app-how-it-works />

    <!-- Bottom CTA -->
    <section class="mn-sol-bottom-cta">
      <div class="mn-sol-container">
        <h2>Ready to Launch Your Unified Workspace?</h2>
        <p>Start managing your organization with ManageNexa today — completely free, with no setup complexity.</p>
        <div class="mn-sol-bottom-actions">
          <a routerLink="/pricing" class="mn-sol-btn-white">Get Started Free</a>
          <a routerLink="/contact" class="mn-sol-btn-outline">Contact Us</a>
        </div>
      </div>
    </section>
  `,
})
export class SolutionsPage implements OnInit {
  activeTabId = 'corporate';

  constructor(private readonly route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const tab = params['tab'];
      if (tab && this.solutions.some((s) => s.id === tab)) {
        this.activeTabId = tab;
      }
    });
  }

  readonly solutions: SolutionTab[] = [
    {
      id: 'corporate',
      label: 'Corporate & Companies',
      badge: 'Company Management',
      title: 'Unify HR, Payroll, Attendance & Team Operations',
      description:
        'ManageNexa empowers modern companies to run departments, track employee attendance, automate payroll cycles, approve leave requests, and monitor KPIs across every branch.',
      highlights: [
        'Centralized employee directory with custom roles & permissions',
        'Automated monthly payroll, leave balances, and shift tracking',
        'Multi-branch performance reports and financial insights',
      ],
      modules: ['Employee Management', 'Payroll', 'Leave & Attendance', 'Task Tracking', 'Role Permissions'],
      metrics: [
        { label: 'Attendance Accuracy', value: '99.2%', accent: 'var(--mn-green)' },
        { label: 'Active Branches', value: '12+', accent: 'var(--mn-blue-light)' },
        { label: 'HR Time Saved', value: '65%', accent: 'var(--mn-purple)' },
      ],
      rows: [
        { name: 'Monthly Payroll Run', meta: '420 Employees • All Branches', status: 'Processed', tone: 'green' },
        { name: 'Leave Approval Queue', meta: '6 Pending Requests', status: 'In Review', tone: 'orange' },
        { name: 'Department KPI Sync', meta: 'Engineering & Sales', status: 'Live', tone: 'blue' },
      ],
    },
    {
      id: 'retail',
      label: 'Shops & Retail',
      badge: 'Retail Management',
      title: 'Control Inventory, Billing, Sales & Customers Effortlessly',
      description:
        'Built for single stores and multi-outlet retail chains. Track real-time stock levels, generate fast invoices, manage suppliers, and keep customer purchase history organized.',
      highlights: [
        'Real-time inventory alerts and multi-store stock transfers',
        'Fast billing workflows with automated tax & receipt logs',
        'Customer loyalty profiles and daily revenue dashboards',
      ],
      modules: ['Inventory Management', 'Customer CRM', 'Billing & Sales', 'Branch Sync', 'Financial Reports'],
      metrics: [
        { label: 'Stock Visibility', value: 'Real-Time', accent: 'var(--mn-blue-light)' },
        { label: 'Billing Speed', value: '3x Faster', accent: 'var(--mn-green)' },
        { label: 'Store Outlets', value: 'Unlimited', accent: 'var(--mn-orange)' },
      ],
      rows: [
        { name: 'POS Counter #1 & #2', meta: '148 Invoices Today', status: 'Active', tone: 'green' },
        { name: 'Low Stock Alert', meta: '14 SKUs Below Threshold', status: 'Reorder', tone: 'orange' },
        { name: 'Customer Loyalty Sync', meta: '3,240 Registered Buyers', status: 'Synced', tone: 'blue' },
      ],
    },
    {
      id: 'education',
      label: 'Schools & Colleges',
      badge: 'Academic Management',
      title: 'Complete Campus Administration for Students & Faculty',
      description:
        'Bring admissions, student records, class schedules, attendance, fee collection, examinations, and parent communication together on one intuitive campus platform.',
      highlights: [
        'End-to-end student lifecycle from admission to graduation',
        'Automated fee reminders, receipts, and concession tracking',
        'Faculty timetables, exam grading, and attendance analytics',
      ],
      modules: ['Student Management', 'Fee Management', 'Attendance', 'Documents', 'Notifications'],
      metrics: [
        { label: 'Fee Collection', value: '100% Tracked', accent: 'var(--mn-green)' },
        { label: 'Departments', value: 'All-in-One', accent: 'var(--mn-blue-light)' },
        { label: 'Parent Updates', value: 'Instant', accent: 'var(--mn-purple)' },
      ],
      rows: [
        { name: 'Morning Attendance', meta: '96.4% Present Today', status: 'Verified', tone: 'green' },
        { name: 'Term Fee Invoices', meta: 'Automated Parent Alerts', status: 'Active', tone: 'blue' },
        { name: 'Exam Schedule Publish', meta: 'Grades 1–12 & UG', status: 'Pending', tone: 'orange' },
      ],
    },
    {
      id: 'coaching',
      label: 'Coaching Institutes',
      badge: 'Institute Management',
      title: 'Organize Batches, Test Series, Fees & Student Progress',
      description:
        'Designed for coaching centers and training academies. Manage multiple batches, track student attendance, monitor test performance, and streamline installment fee plans.',
      highlights: [
        'Flexible batch scheduling and faculty assignment',
        'Installment-friendly fee management with instant receipts',
        'Performance tracking and parent progress notifications',
      ],
      modules: ['Batch Management', 'Fee Plans', 'Performance Tracking', 'Attendance', 'Notifications'],
      metrics: [
        { label: 'Active Batches', value: 'Multi-Shift', accent: 'var(--mn-blue-light)' },
        { label: 'Test Analytics', value: 'Live Charts', accent: 'var(--mn-purple)' },
        { label: 'Setup Time', value: '< 5 Min', accent: 'var(--mn-green)' },
      ],
      rows: [
        { name: 'Morning & Evening Batches', meta: '18 Active Cohorts', status: 'Running', tone: 'green' },
        { name: 'Weekly Test Results', meta: 'Scorecards Published', status: 'Live', tone: 'blue' },
        { name: 'Fee Installment Due', meta: 'Auto Reminders Sent', status: 'Scheduled', tone: 'orange' },
      ],
    },
    {
      id: 'manufacturing',
      label: 'Factories',
      badge: 'Factory Management',
      title: 'Streamline Workforce Shifts, Production & Raw Inventory',
      description:
        'Keep factory floors running smoothly with shift-wise worker attendance, department task tracking, raw material inventory, and daily operational reporting.',
      highlights: [
        'Shift-based worker attendance and overtime payroll calculations',
        'Raw material & finished goods inventory tracking',
        'Department-level productivity and compliance documentation',
      ],
      modules: ['Worker Attendance', 'Shift Payroll', 'Inventory Control', 'Task Management', 'Analytics'],
      metrics: [
        { label: 'Shift Coverage', value: '24/7', accent: 'var(--mn-orange)' },
        { label: 'Inventory Sync', value: 'Live', accent: 'var(--mn-green)' },
        { label: 'Departments', value: 'Unified', accent: 'var(--mn-blue-light)' },
      ],
      rows: [
        { name: 'Shift A & B Check-In', meta: '312 Floor Workers', status: 'On Time', tone: 'green' },
        { name: 'Raw Material Stock', meta: 'Warehouse Units 1–3', status: 'Updated', tone: 'blue' },
        { name: 'Safety & Audit Logs', meta: 'Monthly Compliance', status: 'Due Soon', tone: 'orange' },
      ],
    },
    {
      id: 'healthcare',
      label: 'Hospitals & Clinics',
      badge: 'Healthcare Management',
      title: 'Coordinate Patients, Doctors, Appointments & Billing',
      description:
        'Simplify hospital and clinic administration with structured appointment scheduling, staff rosters, patient records, billing workflows, and secure role-based access.',
      highlights: [
        'Doctor availability, appointment queues, and staff scheduling',
        'Patient billing, invoice history, and document management',
        'Strict role-based access controls for sensitive records',
      ],
      modules: ['Staff Rosters', 'Appointments', 'Billing', 'Document Vault', 'Role Access'],
      metrics: [
        { label: 'Access Control', value: 'Role-Based', accent: 'var(--mn-blue-light)' },
        { label: 'Queue Flow', value: 'Streamlined', accent: 'var(--mn-green)' },
        { label: 'Multi-Clinic', value: 'Supported', accent: 'var(--mn-purple)' },
      ],
      rows: [
        { name: 'OPD Appointment Queue', meta: '42 Scheduled Visits', status: 'Live', tone: 'green' },
        { name: 'Doctor & Nurse Roster', meta: 'Day & Night Shifts', status: 'Synced', tone: 'blue' },
        { name: 'Patient Billing Desk', meta: '12 Invoices Pending', status: 'In Queue', tone: 'orange' },
      ],
    },
  ];

  get activeSolution(): SolutionTab | undefined {
    return this.solutions.find((s) => s.id === this.activeTabId);
  }

  selectTab(id: string): void {
    this.activeTabId = id;
  }
}

