import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { OrgUserItem, PlatformDataService } from '../../../auth/services/platform-data.service';
import { MANAGER_SIDEBAR_LINKS } from '../../manager.routes';

@Component({
  selector: 'app-manager-team-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Team Directory ({{ filteredMembers.length }})</h3>
                <p>Active and inactive members in {{ user.organizationName }}.</p>
              </div>
              <div class="mn-sa-controls">
                <input
                  type="search"
                  class="mn-sa-input"
                  [(ngModel)]="searchTerm"
                  placeholder="Search name, email, role..."
                />
                <select class="mn-sa-select" [(ngModel)]="statusFilter" aria-label="Filter by status">
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>

            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Roles</th>
                    <th>Branch / Dept</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (u of filteredMembers; track u.userId) {
                    <tr>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ u.fullName }}</strong>
                          <span>{{ u.email }}</span>
                        </div>
                      </td>
                      <td><span class="mn-sa-cat-badge">{{ u.roles.join(', ') }}</span></td>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ u.branch?.name || 'Main Branch' }}</strong>
                          <span>{{ u.department?.name || 'General' }}</span>
                        </div>
                      </td>
                      <td>
                        <span
                          class="mn-sa-status"
                          [class.is-active]="u.accountStatus === 'ACTIVE'"
                          [class.is-inactive]="u.accountStatus !== 'ACTIVE'"
                        >
                          {{ u.accountStatus }}
                        </span>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="4" class="mn-sa-empty">No team members found.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class ManagerTeamPage implements OnInit {
  readonly sidebarLinks = MANAGER_SIDEBAR_LINKS;
  searchTerm = '';
  statusFilter = 'ALL';

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
  ) {}

  ngOnInit(): void {
    void this.platformData.loadOrgUsersApi();
  }

  get filteredMembers(): OrgUserItem[] {
    const q = this.searchTerm.trim().toLowerCase();
    return this.platformData.orgUsers().filter((u) => {
      const matchStatus = this.statusFilter === 'ALL' || u.accountStatus === this.statusFilter;
      const matchQuery =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.roles.some((r) => r.toLowerCase().includes(q));
      return matchStatus && matchQuery;
    });
  }
}
