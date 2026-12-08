import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { RouterModule } from '@angular/router';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { PlatformDataService } from '../../../auth/services/platform-data.service';
import { HealthcareWorkspaceComponent } from '../../../healthcare/healthcare-workspace.component';
import { OperationsWorkspaceComponent } from '../../../operations/operations-workspace.component';
import { RetailWorkspaceComponent } from '../../../retail/retail-workspace.component';
import { ToastService } from '../../../shared/services/toast.service';
import { ADMIN_SIDEBAR_LINKS } from '../../admin.routes';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterModule, RoleDashboardShellComponent, HealthcareWorkspaceComponent, RetailWorkspaceComponent, OperationsWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        @if (user.organizationType === 'hospital') {
          <app-healthcare-workspace />
        } @else if (user.organizationType === 'business') {
          <app-retail-workspace />
        } @else if (user.organizationType === 'factory' || user.organizationType === 'other' || user.organizationType === 'company') {
          <app-operations-workspace />
        } @else {
        <div class="mn-sa-workspace">
          <!-- 4 Top-Accented KPI Cards -->
          <div class="mn-sa-kpi-grid">
            <div class="mn-sa-kpi is-accent-blue">
              <span>Total {{ directoryLabel }}</span>
              <strong>{{ membersCount }}</strong>
              <small class="is-blue">Active accounts</small>
            </div>
            <div class="mn-sa-kpi is-accent-emerald">
              <span>Active Users</span>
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

          <!-- 2-Column Overview Split -->
          <div class="mn-sa-overview-split">
            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <h3>Enabled Industry Modules</h3>
                  <p>Active modules for {{ orgConfig.label }}.</p>
                </div>
                <span class="mn-sa-cat-badge">{{ orgConfig.label }}</span>
              </div>

              <div class="mn-sa-health-list">
                @for (mod of moduleList; track mod) {
                  <div class="mn-sa-health-row">
                    <div>
                      <strong>{{ mod }}</strong>
                      <span>Included in {{ user.organizationName }}</span>
                    </div>
                    <span class="mn-sa-status is-active">Enabled</span>
                  </div>
                } @empty {
                  <div class="mn-sa-health-row">
                    <div>
                      <strong>Core Operations</strong>
                      <span>Member, Branch &amp; Role Management</span>
                    </div>
                    <span class="mn-sa-status is-active">Active</span>
                  </div>
                }
              </div>
            </div>

            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <h3>Admin Quick Actions</h3>
                  <p>Daily operations for {{ user.organizationName }}.</p>
                </div>
              </div>

              <div class="mn-sa-health-list">
                <div class="mn-sa-health-row">
                  <div>
                    <strong>{{ addUserLabel }}</strong>
                    <span>Create industry-valid accounts for {{ user.organizationName }}</span>
                  </div>
                  <a routerLink="/admin/users" [queryParams]="{ action: 'create' }" class="mn-sa-btn-view">Add User</a>
                </div>
                <div class="mn-sa-health-row">
                  <div>
                    <strong>{{ directoryLabel }}</strong>
                    <span>Manage {{ membersCount }} users &amp; assign roles</span>
                  </div>
                  <a routerLink="/admin/users" class="mn-sa-btn-view">View All</a>
                </div>
                <div class="mn-sa-health-row">
                  <div>
                    <strong>Branches &amp; Departments</strong>
                    <span>{{ stats.branchesCount }} branches &bull; {{ stats.departmentsCount }} departments</span>
                  </div>
                  <a routerLink="/admin/branches" class="mn-sa-btn-view">Manage</a>
                </div>
                <div class="mn-sa-health-row">
                  <div>
                    <strong>Roles &amp; Permissions</strong>
                    <span>Configure custom roles &amp; RBAC permissions</span>
                  </div>
                  <a routerLink="/admin/roles" class="mn-sa-btn-view">Configure</a>
                </div>
              </div>
            </div>
          </div>
        </div>
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class AdminDashboardPage implements OnInit {
  readonly sidebarLinks = ADMIN_SIDEBAR_LINKS;
  readonly isRefreshing = signal(false);

  constructor(
    readonly authService: AuthService,
    private readonly platformData: PlatformDataService,
    private readonly toast: ToastService,
  ) {}

  ngOnInit(): void {
    void this.authService.loadDashboardFromApi();
    void this.platformData.loadOrgUsersApi();
  }

  async refreshDashboard(): Promise<void> {
    this.isRefreshing.set(true);
    try {
      await Promise.all([
        this.authService.loadDashboardFromApi(),
        this.platformData.loadOrgUsersApi(),
      ]);
      this.toast.success('Admin metrics synced with PostgreSQL.', 'Data Synced');
    } finally {
      this.isRefreshing.set(false);
    }
  }

  get orgConfig() {
    return this.authService.getOrgConfig();
  }

  get stats() {
    return this.authService.liveStats();
  }

  get moduleList(): string[] {
    return this.orgConfig.navItems.filter((item) => item !== 'Overview');
  }

  get membersCount(): number {
    return this.platformData
      .orgUsers()
      .filter((u) => !u.isOwner && !u.roles.includes('ADMIN')).length;
  }

  get addUserLabel(): string {
    const t = this.authService.getOrganizationType();
    if (t === 'education') return 'Add Teacher / Student';
    if (t === 'hospital') return 'Add Doctor / Staff';
    if (t === 'factory') return 'Add Worker / Staff';
    return 'Add Employee / Staff';
  }

  get directoryLabel(): string {
    const t = this.authService.getOrganizationType();
    if (t === 'education') return 'Teachers, Students & Staff';
    if (t === 'hospital') return 'Doctors, Patients & Staff';
    if (t === 'factory') return 'Supervisors & Workers';
    return 'Employees & Staff';
  }
}
