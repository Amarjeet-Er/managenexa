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
import { MANAGER_SIDEBAR_LINKS } from '../../manager.routes';

@Component({
  selector: 'app-manager-dashboard-page',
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
              <span>Team Members</span>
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

          <div class="mn-sa-overview-split">
            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <h3>{{ orgConfig.label }} Modules</h3>
                  <p>Active modules for {{ user.organizationName }}.</p>
                </div>
                <button type="button" class="mn-sa-btn-view" [disabled]="isRefreshing()" (click)="refreshDashboard()">
                  {{ isRefreshing() ? 'Syncing...' : 'Sync Data' }}
                </button>
              </div>

              <div class="mn-sa-health-list">
                @for (mod of moduleList; track mod) {
                  <div class="mn-sa-health-row">
                    <div>
                      <strong>{{ mod }}</strong>
                      <span>{{ orgConfig.label }} workspace capability</span>
                    </div>
                    <span class="mn-sa-status is-active">Enabled</span>
                  </div>
                } @empty {
                  <div class="mn-sa-health-row">
                    <div>
                      <strong>Operations Control</strong>
                      <span>Team &amp; Department Coordination</span>
                    </div>
                    <span class="mn-sa-status is-active">Active</span>
                  </div>
                }
              </div>
            </div>

            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <h3>Manager Quick Actions</h3>
                  <p>Manage team visibility, departments, and operations.</p>
                </div>
              </div>

              <div class="mn-sa-health-list">
                <div class="mn-sa-health-row">
                  <div>
                    <strong>Team Directory</strong>
                    <span>View {{ platformData.orgUsers().length || stats.totalUsers }} organization members</span>
                  </div>
                  <a routerLink="/manager/team" class="mn-sa-btn-view">View Team</a>
                </div>
                <div class="mn-sa-health-row">
                  <div>
                    <strong>Departments &amp; Wings</strong>
                    <span>{{ platformData.orgDepartments().length || stats.departmentsCount }} departments configured</span>
                  </div>
                  <a routerLink="/manager/departments" class="mn-sa-btn-view">Manage</a>
                </div>
                @if (user.organizationType === 'education') {
                  <div class="mn-sa-health-row">
                    <div>
                      <strong>Education Operations</strong>
                      <span>Manage classes, attendance, exams &amp; fees</span>
                    </div>
                    <a routerLink="/manager/education" class="mn-sa-btn-view">Open</a>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class ManagerDashboardPage implements OnInit {
  readonly sidebarLinks = MANAGER_SIDEBAR_LINKS;
  readonly isRefreshing = signal(false);

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
    private readonly toast: ToastService,
  ) {}

  ngOnInit(): void {
    void this.authService.loadDashboardFromApi();
    void this.platformData.loadOrgUsersApi();
    void this.platformData.loadDepartmentsApi();
  }

  async refreshDashboard(): Promise<void> {
    this.isRefreshing.set(true);
    try {
      await Promise.all([
        this.authService.loadDashboardFromApi(),
        this.platformData.loadOrgUsersApi(),
        this.platformData.loadDepartmentsApi(),
      ]);
      this.toast.success('Manager workspace synced with PostgreSQL.', 'Data Synced');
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
    return this.orgConfig.navItems.filter((i) => i !== 'Overview');
  }
}
