import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { OrganizationType, UserRole } from '../../auth/models/auth.model';
import { AuthService } from '../../auth/services/auth.service';
import { API_ENDPOINTS } from '../../core/api-endpoints';
import { HealthcareWorkspaceComponent } from '../../healthcare/healthcare-workspace.component';
import { RetailWorkspaceComponent } from '../../retail/retail-workspace.component';
import { ToastService } from '../services/toast.service';

interface NotificationRecord {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

const INDUSTRY_HIGHLIGHTS: Record<OrganizationType, string[]> = {
  hospital: ['Patient Intake & Care', 'Doctor Schedules & Shifts', 'Clinical Departments', 'Billing & Reception'],
  company: ['Team & HR Operations', 'Department Workflows', 'Attendance & Payroll', 'Enterprise Reporting'],
  education: ['Academic Terms & Batches', 'Faculty & Student Portal', 'Attendance & Examinations', 'Fee & Campus Operations'],
  business: ['Store & Branch Sales', 'Inventory & Billing', 'Customer Accounts', 'Financial Reports'],
  factory: ['Shift & Line Supervision', 'Worker Attendance', 'Production & Inventory', 'Plant Safety Logs'],
  other: ['Core Operations', 'Team Directory', 'Branch Coordination', 'Workspace Reporting'],
};

@Component({
  selector: 'app-industry-role-workspace',
  standalone: true,
  imports: [CommonModule, HealthcareWorkspaceComponent, RetailWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      @if (user.organizationType === 'hospital') {
        <app-healthcare-workspace
          [externalTabLabel]="selectedNav"
          (tabLabelChange)="selectedNavChange.emit($event)"
        />
      } @else if (user.organizationType === 'business') {
        <app-retail-workspace
          [externalTabLabel]="selectedNav"
          (tabLabelChange)="selectedNavChange.emit($event)"
        />
      } @else {
      <div class="mn-sa-workspace">
        <!-- Branded Executive Hero Banner -->
        <div class="mn-sa-hero">
          <div class="mn-sa-hero-left">
            <span class="mn-sa-hero-pill">
              <span class="mn-sa-live-dot" aria-hidden="true"></span>
              {{ user.organizationName }} &bull; {{ orgConfig.label }}
            </span>
            <h2>Welcome, {{ user.name }} &mdash; {{ headline || (user.roleLabel + ' Workspace') }}</h2>
            <p>{{ description }}</p>
          </div>

          <div class="mn-sa-hero-actions">
            <button
              type="button"
              class="mn-sa-hero-btn is-secondary"
              [disabled]="isRefreshing()"
              (click)="refreshWorkspace()"
            >
              {{ isRefreshing() ? 'Syncing...' : 'Sync Live Data' }}
            </button>
          </div>
        </div>

        <!-- 4 Top-Accented KPI Cards (Live PostgreSQL) -->
        <div class="mn-sa-kpi-grid">
          <div class="mn-sa-kpi is-accent-blue">
            <span>Organization Users</span>
            <strong>{{ stats.totalUsers }}</strong>
            <small class="is-blue">{{ user.organizationName }}</small>
          </div>
          <div class="mn-sa-kpi is-accent-emerald">
            <span>Active Members</span>
            <strong>{{ stats.activeUsers }}</strong>
            <small class="is-green">Currently active</small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo">
            <span>Branches</span>
            <strong>{{ stats.branchesCount }}</strong>
            <small class="is-blue">Configured locations</small>
          </div>
          <div class="mn-sa-kpi is-accent-amber">
            <span>Departments</span>
            <strong>{{ stats.departmentsCount }}</strong>
            <small class="is-orange">Operational units</small>
          </div>
        </div>

        <!-- 2-Column Industry & Role Split -->
        <div class="mn-sa-overview-split">
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>{{ orgConfig.label }} Modules</h3>
                <p>Active platform modules configured for your industry.</p>
              </div>
              <span class="mn-sa-cat-badge">{{ user.roleLabel }}</span>
            </div>

            <div class="mn-sa-health-list">
              @for (mod of activeModules; track mod) {
                <div class="mn-sa-health-row">
                  <div>
                    <strong>{{ mod }}</strong>
                    <span>{{ orgConfig.label }} workspace capability</span>
                  </div>
                  <span class="mn-sa-status is-active">Enabled</span>
                </div>
              }
            </div>
          </div>

          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Account &amp; Notifications</h3>
                <p>Your live session context and recent alerts.</p>
              </div>
              <span class="mn-sa-cat-badge">{{ notifications().length }} Alerts</span>
            </div>

            <div class="mn-sa-health-list">
              <div class="mn-sa-health-row">
                <div>
                  <strong>Signed In Email</strong>
                  <span>{{ user.email }}</span>
                </div>
                <span class="mn-sa-status is-active">Verified</span>
              </div>
              @for (notif of notifications().slice(0, 4); track notif.id) {
                <div class="mn-sa-health-row">
                  <div>
                    <strong>{{ notif.title }}</strong>
                    <span>{{ notif.message }}</span>
                  </div>
                  <span class="mn-sa-cat-badge">{{ notif.createdAt | date: 'shortDate' }}</span>
                </div>
              } @empty {
                <div class="mn-sa-health-row">
                  <div>
                    <strong>All Caught Up</strong>
                    <span>No pending notifications in your inbox</span>
                  </div>
                  <span class="mn-sa-cat-badge">Live</span>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
      }
    }
  `,
})
export class IndustryRoleWorkspaceComponent implements OnInit {
  @Input() roleKey: UserRole = 'employee';
  @Input() headline = '';
  @Input() description = 'Access your organization modules, live metrics, and notifications from PostgreSQL.';
  @Input() selectedNav = '';
  @Output() selectedNavChange = new EventEmitter<string>();

  readonly isRefreshing = signal(false);
  readonly notifications = signal<NotificationRecord[]>([]);

  constructor(
    readonly authService: AuthService,
    private readonly http: HttpClient,
    private readonly toast: ToastService,
  ) {}

  ngOnInit(): void {
    void this.authService.loadDashboardFromApi();
    void this.loadNotifications();
  }

  async refreshWorkspace(): Promise<void> {
    this.isRefreshing.set(true);
    try {
      await Promise.all([
        this.authService.loadDashboardFromApi(),
        this.loadNotifications(),
      ]);
      this.toast.success('Workspace synced with PostgreSQL.', 'Data Synced');
    } finally {
      this.isRefreshing.set(false);
    }
  }

  private async loadNotifications(): Promise<void> {
    try {
      const items = await firstValueFrom(
        this.http.get<NotificationRecord[]>(API_ENDPOINTS.notifications),
      );
      this.notifications.set(items ?? []);
    } catch {
      /* ignore if offline */
    }
  }

  get orgConfig() {
    return this.authService.getOrgConfig();
  }

  get stats() {
    return this.authService.liveStats();
  }

  get activeModules(): string[] {
    const fromApi = this.orgConfig.navItems.filter((i) => i !== 'Overview');
    if (fromApi.length > 0) return fromApi;
    const orgType = this.authService.getOrganizationType() ?? 'company';
    return INDUSTRY_HIGHLIGHTS[orgType] ?? INDUSTRY_HIGHLIGHTS.company;
  }
}
