import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';

import { OrganizationType } from '../../auth/models/auth.model';
import { PlatformDataService } from '../../auth/services/platform-data.service';
import { ToastService } from '../../shared/services/toast.service';
import { SuperAdminAuditComponent } from './super-admin-audit.component';
import { SuperAdminEducationComponent } from './super-admin-education.component';
import { SuperAdminMessagesComponent } from './super-admin-messages.component';
import { SuperAdminModulesComponent } from './super-admin-modules.component';
import { SuperAdminOrganizationsComponent } from './super-admin-organizations.component';
import { SuperAdminSettingsComponent } from './super-admin-settings.component';
import { SuperAdminUsersComponent } from './super-admin-users.component';

export const SUPER_ADMIN_NAV_ITEMS = [
  'Platform Overview',
  'Organizations',
  'Education Hub',
  'Users & Roles',
  'Contact Messages',
  'Modules & Permissions',
  'Platform Settings',
  'System & Audit Logs',
];

@Component({
  selector: 'app-super-admin-overview',
  standalone: true,
  imports: [
    CommonModule,
    SuperAdminOrganizationsComponent,
    SuperAdminEducationComponent,
    SuperAdminUsersComponent,
    SuperAdminMessagesComponent,
    SuperAdminModulesComponent,
    SuperAdminSettingsComponent,
    SuperAdminAuditComponent,
  ],
  template: `
    <div class="mn-sa-workspace">
      <!-- Branded Executive Control Bar -->
      <div class="mn-sa-hero">
        <div class="mn-sa-hero-left">
          <span class="mn-sa-hero-pill">
            <span class="mn-sa-live-dot" aria-hidden="true"></span>
            ManageZio Control Plane &bull; Live PostgreSQL
          </span>
          <h2>Platform Operations &amp; Multi-Tenant Governance</h2>
          <p>
            Manage organization approvals, industry configurations, RBAC permissions, and audit trails across all tenants.
          </p>
        </div>

        <div class="mn-sa-hero-actions">
          <button
            type="button"
            class="mn-sa-hero-btn is-secondary"
            [disabled]="isRefreshing()"
            (click)="refreshPlatformData()"
          >
            {{ isRefreshing() ? 'Syncing...' : 'Sync Live Data' }}
          </button>
          <button
            type="button"
            class="mn-sa-hero-btn is-primary"
            (click)="selectSection('Organizations')"
          >
            Review Approvals ({{ pendingCount }})
          </button>
        </div>
      </div>

      @if (activeSection === 'Platform Overview') {
        <div class="mn-sa-kpi-grid">
          <div class="mn-sa-kpi is-accent-blue">
            <span>Total Organizations</span>
            <strong>{{ totalOrganizations }}</strong>
            <small class="is-green">Registered tenants</small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo">
            <span>Total Platform Users</span>
            <strong>{{ totalUsers }}</strong>
            <small class="is-blue">Verified accounts</small>
          </div>
          <div class="mn-sa-kpi is-accent-emerald">
            <span>Education Institutions</span>
            <strong>{{ educationCount }}</strong>
            <small class="is-green">School &bull; College &bull; Coaching</small>
          </div>
          <div class="mn-sa-kpi is-accent-amber">
            <span>Pending Approvals</span>
            <strong>{{ pendingCount }}</strong>
            <small class="is-orange">Awaiting Super Admin review</small>
          </div>
        </div>

        <div class="mn-sa-overview-split">
          <!-- 6 Core Industry Categories -->
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Industry Distribution (6 Core Categories)</h3>
                <p>Live multi-tenant breakdown by industry vertical.</p>
              </div>
              <button type="button" class="mn-sa-btn-link" (click)="selectSection('Organizations')">
                Manage All &rarr;
              </button>
            </div>

            <div class="mn-sa-dist-list">
              @for (item of distributions; track item.category) {
                <div class="mn-sa-dist-item">
                  <div class="mn-sa-dist-top">
                    <div class="mn-sa-dist-label">
                      <span class="mn-sa-dist-swatch" [style.background]="item.color"></span>
                      <strong>{{ item.category }}</strong>
                      <span>{{ item.subLabel }}</span>
                    </div>
                    <strong>{{ item.count }} ({{ item.percentage }}%)</strong>
                  </div>
                  <div class="mn-sa-dist-track">
                    <div
                      class="mn-sa-dist-fill"
                      [style.width.%]="item.percentage"
                      [style.background]="item.color"
                    ></div>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Governance & Security Posture -->
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Security &amp; Governance Posture</h3>
                <p>Active platform enforcement rules.</p>
              </div>
              <button type="button" class="mn-sa-btn-link" (click)="selectSection('System & Audit Logs')">
                Audit Logs &rarr;
              </button>
            </div>

            <div class="mn-sa-health-list">
              <div class="mn-sa-health-row">
                <div>
                  <strong>Tenant Isolation</strong>
                  <span>Organization ID resolved from JWT membership</span>
                </div>
                <span class="mn-sa-status is-active">Enforced</span>
              </div>
              <div class="mn-sa-health-row">
                <div>
                  <strong>Owner Approval Gate</strong>
                  <span>New signups default to PENDING_APPROVAL</span>
                </div>
                <span class="mn-sa-status is-active">Active</span>
              </div>
              <div class="mn-sa-health-row">
                <div>
                  <strong>Industry Role Validation</strong>
                  <span>Roles restricted to applicable industry verticals</span>
                </div>
                <span class="mn-sa-status is-active">Active</span>
              </div>
              <div class="mn-sa-health-row">
                <div>
                  <strong>Token Rotation &amp; Reuse Guard</strong>
                  <span>SHA-256 hashed refresh token families</span>
                </div>
                <span class="mn-sa-status is-active">Enabled</span>
              </div>
            </div>
          </div>
        </div>

        <app-super-admin-organizations />
      }

      @if (activeSection === 'Organizations') {
        <app-super-admin-organizations />
      }

      @defer (when activeSection === 'Education Hub') {
        @if (activeSection === 'Education Hub') {
          <app-super-admin-education />
        }
      }

      @defer (when activeSection === 'Users & Roles') {
        @if (activeSection === 'Users & Roles') {
          <app-super-admin-users />
        }
      }

      @defer (when activeSection === 'Contact Messages') {
        @if (activeSection === 'Contact Messages') {
          <app-super-admin-messages />
        }
      }

      @defer (when activeSection === 'Modules & Permissions') {
        @if (activeSection === 'Modules & Permissions') {
          <app-super-admin-modules />
        }
      }

      @defer (when activeSection === 'Platform Settings') {
        @if (activeSection === 'Platform Settings') {
          <app-super-admin-settings />
        }
      }

      @defer (when activeSection === 'System & Audit Logs') {
        @if (activeSection === 'System & Audit Logs') {
          <app-super-admin-audit />
        }
      }
    </div>
  `,
})
export class SuperAdminOverviewComponent implements OnInit {
  @Input() activeSection = 'Platform Overview';
  @Output() activeSectionChange = new EventEmitter<string>();

  readonly navItems = SUPER_ADMIN_NAV_ITEMS;
  readonly isRefreshing = signal(false);

  constructor(
    private readonly platformData: PlatformDataService,
    private readonly toast: ToastService,
  ) {}

  ngOnInit(): void {
    void this.refreshInitialOverview();
  }

  private async refreshInitialOverview(): Promise<void> {
    this.isRefreshing.set(true);
    try {
      await Promise.all([
        this.platformData.loadSuperAdminDashboardApi(),
        this.platformData.loadOrganizationsFromApi(),
      ]);
    } finally {
      this.isRefreshing.set(false);
    }
  }

  async refreshPlatformData(): Promise<void> {
    this.isRefreshing.set(true);
    try {
      await Promise.all([
        this.platformData.loadSuperAdminDashboardApi(),
        this.platformData.loadOrganizationsFromApi(),
      ]);
      this.toast.success('Platform metrics synced with PostgreSQL.', 'Data Synced');
    } finally {
      this.isRefreshing.set(false);
    }
  }

  get totalOrganizations(): number {
    return this.platformData.organizations().length || this.platformData.superAdminStats().totalOrganizations;
  }

  get totalUsers(): number {
    return this.platformData.superAdminStats().totalUsers;
  }

  get educationCount(): number {
    return this.platformData.organizations().filter((o) => o.organizationType === 'education').length;
  }

  get pendingCount(): number {
    return this.platformData.organizations().filter((o) => o.status === 'Pending').length;
  }

  get distributions(): Array<{
    category: string;
    subLabel: string;
    count: number;
    percentage: number;
    color: string;
  }> {
    const orgs = this.platformData.organizations();
    const total = orgs.length;
    const defs: Array<{ type: OrganizationType; category: string; subLabel: string; color: string }> = [
      { type: 'education', category: 'Education', subLabel: 'School, College & Coaching', color: '#0077FF' },
      { type: 'company', category: 'Company', subLabel: 'Corporate & IT', color: '#7C3AED' },
      { type: 'business', category: 'Business', subLabel: 'Retail & SMEs', color: '#059669' },
      { type: 'factory', category: 'Factory', subLabel: 'Manufacturing Plants', color: '#D97706' },
      { type: 'hospital', category: 'Hospital', subLabel: 'Healthcare & Clinics', color: '#0891B2' },
      { type: 'other', category: 'Other', subLabel: 'NGOs & Custom', color: '#64748B' },
    ];

    return defs.map((d) => {
      const count = orgs.filter((o) => o.organizationType === d.type).length;
      const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
      return { category: d.category, subLabel: d.subLabel, count, percentage, color: d.color };
    });
  }

  selectSection(section: string): void {
    this.activeSection = section;
    this.activeSectionChange.emit(section);
  }
}
