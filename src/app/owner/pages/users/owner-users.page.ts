import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { OrgUserItem, PlatformDataService } from '../../../auth/services/platform-data.service';
import { ToastService } from '../../../shared/services/toast.service';
import { OWNER_SIDEBAR_LINKS } from '../../owner.routes';

@Component({
  selector: 'app-owner-users-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser(); as owner) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Organization Members ({{ filteredUsers.length }})</h3>
                <p>Strictly scoped to {{ owner.organizationName }}.</p>
              </div>
              <div class="mn-sa-controls">
                <input
                  type="search"
                  class="mn-sa-input"
                  [(ngModel)]="searchTerm"
                  placeholder="Search name, email, role..."
                />
                <button type="button" class="mn-sa-save-btn" (click)="openCreateModal()">
                  + Create Admin
                </button>
              </div>
            </div>

            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Roles</th>
                    <th>Branch / Dept</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  @for (u of filteredUsers; track u.userId) {
                    <tr>
                      <td>
                        <div class="mn-sa-org-cell">
                          <strong>{{ u.fullName }}</strong>
                          <span>{{ u.email }}</span>
                        </div>
                      </td>
                      <td>
                        <span class="mn-sa-cat-badge">{{ u.roles.join(', ') }}</span>
                      </td>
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
                      <td>
                        @if (!u.isOwner && u.userId !== owner.id) {
                          <button
                            type="button"
                            [class]="u.accountStatus === 'ACTIVE' ? 'mn-sa-btn-suspend' : 'mn-sa-btn-approve'"
                            (click)="toggleStatus(u)"
                          >
                            {{ u.accountStatus === 'ACTIVE' ? 'Deactivate' : 'Activate' }}
                          </button>
                        } @else {
                          <span class="mn-sa-muted-lbl">Owner</span>
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="mn-sa-empty">No users found in your organization yet.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Create Admin Modal -->
          @if (createModalOpen()) {
            <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="createModalOpen.set(false)">
              <div class="mn-sa-modal" style="max-width: 680px;" (click)="$event.stopPropagation()">
                <h3>Create Admin Account</h3>
                <p>Register an Admin who will manage daily operations and internal members for {{ owner.organizationName }}.</p>
                <form class="mn-sa-form" (ngSubmit)="onCreateSubmit()" novalidate style="margin-top: 12px;">
                  <div class="mn-sa-form-grid">
                    <div class="mn-sa-field">
                      <label for="iu-name">Full Name</label>
                      <input id="iu-name" name="fullName" type="text" required [(ngModel)]="fullName" class="mn-sa-input" placeholder="Enter full name" />
                    </div>

                    <div class="mn-sa-field">
                      <label for="iu-email">Email Address</label>
                      <input id="iu-email" name="email" type="email" required [(ngModel)]="email" class="mn-sa-input" placeholder="Enter email address" />
                    </div>

                    <div class="mn-sa-field">
                      <label for="iu-mobile">Mobile Number</label>
                      <input id="iu-mobile" name="mobile" type="tel" required [(ngModel)]="mobile" class="mn-sa-input" placeholder="Enter mobile number" />
                    </div>

                    <div class="mn-sa-field">
                      <label for="iu-role">Role (Owner Permission)</label>
                      <input id="iu-role" type="text" value="ADMIN" disabled class="mn-sa-input" />
                    </div>

                    <div class="mn-sa-field">
                      <label for="iu-branch">Assigned Branch (Optional)</label>
                      <select id="iu-branch" name="branchId" [(ngModel)]="branchId" class="mn-sa-select">
                        <option value="">Default / Main</option>
                        @for (b of platformData.orgBranches(); track b.id) {
                          <option [value]="b.id">{{ b.name }}</option>
                        }
                      </select>
                    </div>

                    <div class="mn-sa-field">
                      <label for="iu-dept">Assigned Department (Optional)</label>
                      <select id="iu-dept" name="departmentId" [(ngModel)]="departmentId" class="mn-sa-select">
                        <option value="">General</option>
                        @for (d of platformData.orgDepartments(); track d.id) {
                          <option [value]="d.id">{{ d.name }}</option>
                        }
                      </select>
                    </div>

                    <div class="mn-sa-field">
                      <label for="iu-pass">Temporary Password</label>
                      <input id="iu-pass" name="temporaryPassword" type="password" required minlength="8" [(ngModel)]="temporaryPassword" class="mn-sa-input" placeholder="Min. 8 characters" />
                    </div>

                    <div class="mn-sa-field">
                      <label for="iu-status">Account Status</label>
                      <select id="iu-status" name="accountStatus" [(ngModel)]="accountStatus" class="mn-sa-select">
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                      </select>
                    </div>
                  </div>

                  <div class="mn-sa-modal-actions" style="margin-top: 16px;">
                    <button type="button" class="mn-sa-btn-view" (click)="createModalOpen.set(false)">Cancel</button>
                    <button type="submit" class="mn-sa-btn-approve" [disabled]="isSubmitting()">
                      {{ isSubmitting() ? 'Creating...' : 'Create Admin Account' }}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          }
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class OwnerUsersPage implements OnInit {
  readonly sidebarLinks = OWNER_SIDEBAR_LINKS;
  readonly createModalOpen = signal(false);
  readonly isSubmitting = signal(false);

  searchTerm = '';
  fullName = '';
  email = '';
  mobile = '';
  branchId = '';
  departmentId = '';
  temporaryPassword = '';
  accountStatus: 'ACTIVE' | 'INACTIVE' = 'ACTIVE';

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
    private readonly toast: ToastService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    void this.platformData.loadOrgUsersApi();
    void this.platformData.loadBranchesApi();
    void this.platformData.loadDepartmentsApi();
    this.route.queryParams.subscribe((params) => {
      if (params['action'] === 'create') {
        this.openCreateModal();
      }
    });
  }

  get filteredUsers(): OrgUserItem[] {
    const q = this.searchTerm.trim().toLowerCase();
    return this.platformData.orgUsers().filter((u) => {
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.roles.some((r) => r.toLowerCase().includes(q))
      );
    });
  }

  openCreateModal(): void {
    this.fullName = '';
    this.email = '';
    this.mobile = '';
    this.branchId = '';
    this.departmentId = '';
    this.temporaryPassword = '';
    this.accountStatus = 'ACTIVE';
    this.createModalOpen.set(true);
  }

  async onCreateSubmit(): Promise<void> {
    if (!this.fullName.trim() || !this.email.trim() || !this.mobile.trim() || this.temporaryPassword.length < 8) {
      this.toast.error('Please fill Full Name, Email, Mobile, and an 8+ character password.');
      return;
    }

    this.isSubmitting.set(true);
    try {
      const res = await this.platformData.createOrgUserApi({
        fullName: this.fullName,
        email: this.email,
        mobileNumber: this.mobile,
        roleKeys: ['ADMIN'],
        temporaryPassword: this.temporaryPassword,
        ...(this.branchId ? { branchId: this.branchId } : {}),
        ...(this.departmentId ? { departmentId: this.departmentId } : {}),
        accountStatus: this.accountStatus,
      });

      if (res.success) {
        this.createModalOpen.set(false);
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }

  toggleStatus(u: OrgUserItem): void {
    void this.platformData.toggleOrgUserStatusApi(u.userId, u.accountStatus !== 'ACTIVE');
  }
}
