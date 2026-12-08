import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { RouterModule } from '@angular/router';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { EducationWorkspaceComponent } from '../../../education/education-workspace.component';
import { HealthcareWorkspaceComponent } from '../../../healthcare/healthcare-workspace.component';
import { OperationsWorkspaceComponent } from '../../../operations/operations-workspace.component';
import { RetailWorkspaceComponent } from '../../../retail/retail-workspace.component';
import { ToastService } from '../../../shared/services/toast.service';
import { OWNER_SIDEBAR_LINKS } from '../../owner.routes';

@Component({
  selector: 'app-owner-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterModule, RoleDashboardShellComponent, EducationWorkspaceComponent, HealthcareWorkspaceComponent, RetailWorkspaceComponent, OperationsWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        @if (user.organizationType === 'hospital') {
          <app-healthcare-workspace />
        } @else if (user.organizationType === 'education') {
          <app-education-workspace mode="admin" />
        } @else if (user.organizationType === 'business') {
          <app-retail-workspace />
        } @else if (user.organizationType === 'factory' || user.organizationType === 'other' || user.organizationType === 'company') {
          <app-operations-workspace />
        } @else {
        <div class="mn-sa-workspace">
          <!-- 4 Top-Accented KPI Cards -->
          <div class="mn-sa-kpi-grid">
            <div class="mn-sa-kpi is-accent-blue">
              <span>Total Users</span>
              <strong>{{ stats.totalUsers }}</strong>
              <small class="is-blue">Organization members</small>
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
                      <span>Included in your organization workspace</span>
                    </div>
                    <span class="mn-sa-status is-active">Enabled</span>
                  </div>
                } @empty {
                  <div class="mn-sa-health-row">
                    <div>
                      <strong>Core Workspace</strong>
                      <span>Organization &amp; User Management</span>
                    </div>
                    <span class="mn-sa-status is-active">Active</span>
                  </div>
                }
              </div>
            </div>

            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <h3>Owner Quick Actions</h3>
                  <p>Manage leadership, structure, and profile.</p>
                </div>
              </div>

              <div class="mn-sa-health-list">
                <div class="mn-sa-health-row">
                  <div>
                    <strong>Register Admin Account</strong>
                    <span>Create organization administrators</span>
                  </div>
                  <a routerLink="/owner/users" [queryParams]="{ action: 'create' }" class="mn-sa-btn-view">Create Admin</a>
                </div>
                <div class="mn-sa-health-row">
                  <div>
                    <strong>Organization Directory</strong>
                    <span>View all {{ stats.totalUsers }} users in {{ user.organizationName }}</span>
                  </div>
                  <a routerLink="/owner/users" class="mn-sa-btn-view">View Users</a>
                </div>
                <div class="mn-sa-health-row">
                  <div>
                    <strong>Branches &amp; Departments</strong>
                    <span>{{ stats.branchesCount }} branches &bull; {{ stats.departmentsCount }} departments</span>
                  </div>
                  <a routerLink="/owner/branches" class="mn-sa-btn-view">Manage</a>
                </div>
                <div class="mn-sa-health-row">
                  <div>
                    <strong>Organization Profile</strong>
                    <span>Update address, contact, and settings</span>
                  </div>
                  <a routerLink="/owner/profile" class="mn-sa-btn-view">Edit Profile</a>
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
export class OwnerDashboardPage implements OnInit {
  readonly sidebarLinks = OWNER_SIDEBAR_LINKS;
  readonly isRefreshing = signal(false);

  constructor(
    readonly authService: AuthService,
    private readonly toast: ToastService,
  ) {}

  ngOnInit(): void {
    void this.authService.loadDashboardFromApi();
  }

  async refreshDashboard(): Promise<void> {
    this.isRefreshing.set(true);
    try {
      await this.authService.loadDashboardFromApi();
      this.toast.success('Organization metrics synced with PostgreSQL.', 'Data Synced');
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
}
