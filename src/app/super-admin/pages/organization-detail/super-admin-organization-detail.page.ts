import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { OrganizationRecord } from '../../../auth/models/auth.model';
import { AuthService } from '../../../auth/services/auth.service';
import { OrgUserItem, PlatformDataService } from '../../../auth/services/platform-data.service';
import { SUPER_ADMIN_SIDEBAR_LINKS } from '../../super-admin.routes';

@Component({
  selector: 'app-super-admin-organization-detail-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser()) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <div>
            <a routerLink="/super-admin/organizations" class="mn-sa-btn-view">&larr; Back to Organizations</a>
          </div>

          @if (organization(); as org) {
            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <span class="mn-sa-cat-badge">{{ org.id }}</span>
                  <h3>{{ org.name }}</h3>
                  <p>
                    {{ org.organizationType | titlecase }}
                    @if (org.institutionType) {
                      &bull; {{ org.institutionType | titlecase }}
                    }
                  </p>
                </div>

                <div class="mn-sa-action-row">
                  <span class="mn-sa-status" [class]="'is-' + org.status.toLowerCase()">{{ org.status }}</span>
                  @if (org.status !== 'Approved') {
                    <button type="button" class="mn-sa-btn-approve" (click)="approve(org.id)">
                      Approve
                    </button>
                  }
                  @if (org.status === 'Pending') {
                    <button type="button" class="mn-sa-btn-suspend" (click)="showRejectBox = !showRejectBox">
                      Reject
                    </button>
                  }
                  @if (org.status === 'Approved') {
                    <button type="button" class="mn-sa-btn-suspend" (click)="suspend(org.id)">
                      Suspend
                    </button>
                  }
                  @if (org.status === 'Suspended') {
                    <button type="button" class="mn-sa-btn-approve" (click)="activate(org.id)">
                      Activate
                    </button>
                  }
                </div>
              </div>

              @if (showRejectBox && org.status === 'Pending') {
                <div class="mn-sa-reject-inline">
                  <input
                    type="text"
                    class="mn-sa-input"
                    [(ngModel)]="rejectReason"
                    placeholder="Enter rejection reason..."
                  />
                  <button
                    type="button"
                    class="mn-sa-btn-suspend"
                    (click)="reject(org.id)"
                  >
                    Confirm Reject
                  </button>
                </div>
              }

              @if (org.rejectionReason) {
                <div class="mn-sa-toast is-danger">
                  <strong>Rejection Reason:</strong> {{ org.rejectionReason }}
                </div>
              }

              <div class="mn-sa-detail-grid">
                <div><span>Owner Name</span><strong>{{ org.ownerName }}</strong></div>
                <div><span>Owner Email</span><strong>{{ org.ownerEmail }}</strong></div>
                <div><span>Owner Mobile</span><strong>{{ org.ownerMobile || 'N/A' }}</strong></div>
                <div><span>Registration Date</span><strong>{{ org.registrationDate }}</strong></div>
                <div><span>Location</span><strong>{{ org.city }}, {{ org.state }}, {{ org.country }}</strong></div>
                <div><span>Address</span><strong>{{ org.address }}</strong></div>
                <div><span>Branches</span><strong>{{ org.branches.join(', ') || 'None' }}</strong></div>
                <div><span>Departments</span><strong>{{ org.departments.join(', ') || 'None' }}</strong></div>
              </div>
            </div>

            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <h3>Organization Users ({{ orgUsers().length }})</h3>
                  <p>Accounts linked to {{ org.name }} in PostgreSQL.</p>
                </div>
              </div>
              <div class="mn-sa-table-wrap">
                <table class="mn-sa-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Roles</th>
                      <th>Branch</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (u of orgUsers(); track u.userId) {
                      <tr>
                        <td><strong>{{ u.fullName }}</strong></td>
                        <td>{{ u.email }}</td>
                        <td><span class="mn-sa-cat-badge">{{ u.roles.join(', ') }}</span></td>
                        <td>{{ u.branch?.name || 'Main Branch' }}</td>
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
                        <td colspan="5" class="mn-sa-empty">No users found for this organization.</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          } @else {
            <div class="mn-sa-card">
              <p class="mn-sa-empty">{{ isLoading() ? 'Loading organization details...' : 'Organization not found.' }}</p>
            </div>
          }
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class SuperAdminOrganizationDetailPage implements OnInit {
  readonly sidebarLinks = SUPER_ADMIN_SIDEBAR_LINKS;
  readonly organization = signal<OrganizationRecord | null>(null);
  readonly orgUsers = signal<OrgUserItem[]>([]);
  readonly isLoading = signal(true);

  orgId = '';
  showRejectBox = false;
  rejectReason = '';

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.orgId = params['id'] ?? '';
      if (this.orgId) {
        void this.loadDetail();
      }
    });
  }

  private async loadDetail(): Promise<void> {
    this.isLoading.set(true);
    try {
      const detail = await this.platformData.loadOrganizationDetailApi(this.orgId);
      this.organization.set(detail.organization);
      this.orgUsers.set(detail.users);
    } finally {
      this.isLoading.set(false);
    }
  }

  approve(id: string): void {
    this.platformData.approveOrganization(id);
    setTimeout(() => void this.loadDetail(), 350);
  }

  reject(id: string): void {
    this.platformData.rejectOrganization(id, this.rejectReason);
    this.showRejectBox = false;
    setTimeout(() => void this.loadDetail(), 350);
  }

  suspend(id: string): void {
    this.platformData.suspendOrganization(id);
    setTimeout(() => void this.loadDetail(), 350);
  }

  activate(id: string): void {
    this.platformData.activateOrganization(id);
    setTimeout(() => void this.loadDetail(), 350);
  }
}
