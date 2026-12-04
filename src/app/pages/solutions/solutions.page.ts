import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { HowItWorksComponent } from '../../sections/how-it-works/how-it-works.component';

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
  imports: [CommonModule, RouterModule, HowItWorksComponent],
  template: `
    <!-- Interactive Solution Tabs Section -->
    <section class="mn-sol-tabs-section" aria-label="Interactive industry solutions">
      <div class="mn-sol-container">
        <div class="mn-sol-section-head">
          <h2 class="mn-section-title">Explore Solutions by Organization Type</h2>
          <p class="mn-section-subtitle">
            Switch tabs to inspect industry-specific modules, role portals, and real-time operational workflows.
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
                  <a routerLink="/signup" class="mn-sol-btn-primary">
                    Start Free Workspace
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </a>
                  <a routerLink="/contact" class="mn-sol-btn-secondary">Book a Demo</a>
                </div>
              </div>

              <!-- Right Visual Preview Card (Navy SaaS Workspace Snapshot) -->
              <div class="mn-sol-panel-visual">
                <div class="mn-sol-preview-card">
                  <div class="mn-sol-preview-topbar">
                    <div class="mn-sol-preview-brand">
                      <span class="mn-sol-live-dot" aria-hidden="true"></span>
                      <span class="mn-sol-preview-title">{{ sol.badge }} Workspace</span>
                    </div>
                    <span class="mn-sol-preview-tag">Live Portal</span>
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

    <!-- 4-Step Process -->
    <app-how-it-works />

    <!-- Bottom CTA -->
    <section class="mn-sol-bottom-cta">
      <div class="mn-sol-container">
        <h2>Ready to Launch Your Unified Workspace?</h2>
        <p>Start managing your organization with ManageZio today — completely free, with no setup complexity.</p>
        <div class="mn-sol-bottom-actions">
          <a routerLink="/pricing" class="mn-sol-btn-white">Get Started Free</a>
          <a routerLink="/contact" class="mn-sol-btn-outline">Contact Us</a>
        </div>
      </div>
    </section>
  `,
})
export class SolutionsPage implements OnInit {
  activeTabId = 'healthcare';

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
      id: 'healthcare',
      label: 'Healthcare & Hospital',
      badge: 'Healthcare & Hospital',
      title: 'Complete Hospital, Clinic, Pharmacy & Lab Operations',
      description:
        'Run patient registration, online doctor slot booking with daily token caps, OPD/IPD wards, FEFO pharmacy, and diagnostic labs in one secure system.',
      highlights: [
        'Doctor slot booking with daily token limits & live OPD queues',
        'IPD wards, emergency, ICU/OT workflows & LIS/RIS lab reports',
        'FEFO batch-expiry pharmacy, patient portal & role-based access',
      ],
      modules: ['OPD & IPD', 'Token Booking', 'FEFO Pharmacy', 'Lab & Radiology', 'Patient Portal', 'Billing & TPA'],
      metrics: [
        { label: 'Token Control', value: 'Daily Caps', accent: '#60a5fa' },
        { label: 'Expiry Tracking', value: 'FEFO Live', accent: '#34d399' },
        { label: 'Multi-Clinic', value: 'Supported', accent: '#c084fc' },
      ],
      rows: [
        { name: 'OPD Token Queue', meta: '42 Booked • Daily Cap Active', status: 'Live', tone: 'green' },
        { name: 'FEFO Pharmacy Stock', meta: 'Batch Expiry Alerts Enabled', status: 'Synced', tone: 'blue' },
        { name: 'Diagnostic Lab Desk', meta: '12 Reports Ready for Review', status: 'In Queue', tone: 'orange' },
      ],
    },
    {
      id: 'retail',
      label: 'Retail & Commerce',
      badge: 'Retail & Commerce',
      title: 'Fast POS Billing, Inventory, Suppliers & Purchase Orders',
      description:
        'Built for single shops, supermarkets, and multi-outlet retail stores. Run fast POS checkout, track SKU stock, manage suppliers & POs, and engage customers.',
      highlights: [
        'Fast barcode POS billing with GST invoices, returns & cash logs',
        'Real-time SKU inventory, purchase orders, GRN & low-stock alerts',
        'Supplier ledger, customer portal & multi-store sales analytics',
      ],
      modules: ['POS Checkout', 'SKU Inventory', 'Purchase Orders', 'Suppliers', 'Customer Portal', 'GST & Returns'],
      metrics: [
        { label: 'Stock Visibility', value: 'Real-Time', accent: '#60a5fa' },
        { label: 'Billing Speed', value: '3x Faster', accent: '#34d399' },
        { label: 'Store Outlets', value: 'Multi-Branch', accent: '#c084fc' },
      ],
      rows: [
        { name: 'POS Counter #1 & #2', meta: '148 Invoices Today', status: 'Active', tone: 'green' },
        { name: 'Purchase Order #PO-418', meta: '14 SKUs Pending GRN', status: 'Ordered', tone: 'orange' },
        { name: 'Customer & Supplier Sync', meta: '3,240 Registered Accounts', status: 'Synced', tone: 'blue' },
      ],
    },
    {
      id: 'education',
      label: 'Education',
      badge: 'Education',
      title: 'Unified Campus Management for Schools, Colleges & Institutes',
      description:
        'Streamline student admissions, class timetables, daily attendance, exam grading, fee collection, and dedicated student & parent portals in one workspace.',
      highlights: [
        'End-to-end student lifecycle from admission to exams & results',
        'Automated fee invoicing, installment reminders & digital receipts',
        'Faculty timetables, daily attendance & student/parent portals',
      ],
      modules: ['Admissions & Classes', 'Attendance', 'Exams & Results', 'Fee Invoicing', 'Student Portal', 'Staff Directory'],
      metrics: [
        { label: 'Fee Collection', value: '100% Tracked', accent: '#34d399' },
        { label: 'Departments', value: 'All-in-One', accent: '#60a5fa' },
        { label: 'Parent Updates', value: 'Instant', accent: '#c084fc' },
      ],
      rows: [
        { name: 'Morning Attendance', meta: '96.4% Present Today', status: 'Verified', tone: 'green' },
        { name: 'Term Fee Invoices', meta: 'Automated Student Alerts', status: 'Active', tone: 'blue' },
        { name: 'Exam Schedule Publish', meta: 'Classes 1–12 & Batches', status: 'Scheduled', tone: 'orange' },
      ],
    },
    {
      id: 'corporate',
      label: 'Company',
      badge: 'Company',
      title: 'HR, Attendance, Payroll & Multi-Branch Team Control',
      description:
        'Centralize employee onboarding, department hierarchies, shift attendance, automated payroll cycles, leave approvals, and granular role permissions (RBAC).',
      highlights: [
        'Centralized employee directory with granular role access (RBAC)',
        'Automated monthly payroll, leave balances & shift tracking',
        'Multi-branch performance reports and financial insights',
      ],
      modules: ['Employee HR', 'Payroll', 'Leave & Attendance', 'Multi-Branch', 'Role Access (RBAC)', 'KPI Reports'],
      metrics: [
        { label: 'Attendance Accuracy', value: '99.2%', accent: '#34d399' },
        { label: 'Active Branches', value: 'Multi-Site', accent: '#60a5fa' },
        { label: 'HR Time Saved', value: '65%', accent: '#c084fc' },
      ],
      rows: [
        { name: 'Monthly Payroll Run', meta: '420 Employees • All Branches', status: 'Processed', tone: 'green' },
        { name: 'Leave Approval Queue', meta: '6 Pending Requests', status: 'In Review', tone: 'orange' },
        { name: 'Department KPI Sync', meta: 'Operations & Sales', status: 'Live', tone: 'blue' },
      ],
    },
    {
      id: 'manufacturing',
      label: 'Factory',
      badge: 'Factory',
      title: 'Workforce Shifts, Raw Inventory & Plant Operations',
      description:
        'Coordinate 24/7 factory shifts, floor-worker attendance, overtime payroll, raw-material inventory, supplier purchase orders, and compliance logs.',
      highlights: [
        'Shift-based worker attendance and overtime payroll calculations',
        'Raw-material & finished-goods stock with supplier tracking',
        'Department-level productivity, safety & compliance audit logs',
      ],
      modules: ['Shift Rosters', 'Floor Attendance', 'Overtime Payroll', 'Raw Inventory', 'Purchase Orders', 'Audit Logs'],
      metrics: [
        { label: 'Shift Coverage', value: '24/7', accent: '#fbbf24' },
        { label: 'Inventory Sync', value: 'Live', accent: '#34d399' },
        { label: 'Departments', value: 'Unified', accent: '#60a5fa' },
      ],
      rows: [
        { name: 'Shift A & B Check-In', meta: '312 Floor Workers', status: 'On Time', tone: 'green' },
        { name: 'Raw Material Stock', meta: 'Warehouse Units 1–3', status: 'Updated', tone: 'blue' },
        { name: 'Safety & Audit Logs', meta: 'Monthly Compliance', status: 'Due Soon', tone: 'orange' },
      ],
    },
    {
      id: 'other',
      label: 'Other',
      badge: 'Custom Organization',
      title: 'Flexible Multi-Branch Workspace for Any Organization',
      description:
        'Designed for NGOs, trusts, agencies, clubs, and custom teams — configure custom roles, member portals, billing, and live operational reports in minutes.',
      highlights: [
        'Custom role-based access control (RBAC) for staff & members',
        'Multi-branch coordination, attendance, billing & document tracking',
        'Live analytics and exportable reports tailored to your workflow',
      ],
      modules: ['Custom Roles (RBAC)', 'Member Portals', 'Attendance & Tasks', 'Billing & Records', 'Multi-Branch', 'Live Reports'],
      metrics: [
        { label: 'Setup Time', value: '< 5 Min', accent: '#34d399' },
        { label: 'Access Control', value: 'RBAC', accent: '#60a5fa' },
        { label: 'Branches', value: 'Multi-Site', accent: '#c084fc' },
      ],
      rows: [
        { name: 'Workspace Roles Configured', meta: 'Admin, Manager & Staff', status: 'Active', tone: 'green' },
        { name: 'Branch Operations Sync', meta: 'All Locations Connected', status: 'Live', tone: 'blue' },
        { name: 'Monthly Summary Report', meta: 'Ready to Export', status: 'Updated', tone: 'green' },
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

