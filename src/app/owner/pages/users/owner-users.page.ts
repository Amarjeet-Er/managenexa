import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { OrgUserItem, PlatformDataService } from '../../../auth/services/platform-data.service';
import { API_BASE_URL } from '../../../core/api-endpoints';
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
                          <div class="mn-owner-actions">
                            <button type="button" class="mn-owner-act is-edit" (click)="openEditModal(u)">Edit</button>
                            @if (u.accountStatus !== 'ACTIVE') {
                              <button type="button" class="mn-owner-act is-active" (click)="setStatus(u, 'ACTIVE')">Active</button>
                            } @else {
                              <button type="button" class="mn-owner-act is-suspend" (click)="setStatus(u, 'SUSPENDED')">Suspend</button>
                            }
                            <button type="button" class="mn-owner-act is-delete" (click)="deleteUser(u)">Delete</button>
                          </div>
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
                <p>Register an Admin who will manage branches, departments, doctors &amp; staff for {{ owner.organizationName }}.</p>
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

          <!-- Edit Member Modal -->
          @if (editModalOpen()) {
            <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="editModalOpen.set(false)">
              <div class="mn-sa-modal" style="max-width: 620px;" (click)="$event.stopPropagation()">
                <h3>Edit Member Details</h3>
                <p>Update profile, branch, department, or status in {{ owner.organizationName }}.</p>
                <form class="mn-sa-form" (ngSubmit)="onEditSubmit()" novalidate style="margin-top: 12px;">
                  <div class="mn-sa-form-grid">
                    <div class="mn-sa-field">
                      <label for="eu-name">Full Name</label>
                      <input id="eu-name" name="fullName" type="text" required [(ngModel)]="fullName" class="mn-sa-input" />
                    </div>
                    <div class="mn-sa-field">
                      <label for="eu-mobile">Mobile Number</label>
                      <input id="eu-mobile" name="mobile" type="tel" required [(ngModel)]="mobile" class="mn-sa-input" />
                    </div>
                    <div class="mn-sa-field">
                      <label for="eu-branch">Branch</label>
                      <select id="eu-branch" name="branchId" [(ngModel)]="branchId" class="mn-sa-select">
                        <option value="">Default / Main</option>
                        @for (b of platformData.orgBranches(); track b.id) {
                          <option [value]="b.id">{{ b.name }}</option>
                        }
                      </select>
                    </div>
                    <div class="mn-sa-field">
                      <label for="eu-dept">Department</label>
                      <select id="eu-dept" name="departmentId" [(ngModel)]="departmentId" class="mn-sa-select">
                        <option value="">General</option>
                        @for (d of platformData.orgDepartments(); track d.id) {
                          <option [value]="d.id">{{ d.name }}</option>
                        }
                      </select>
                    </div>
                    <div class="mn-sa-field">
                      <label for="eu-status">Account Status</label>
                      <select id="eu-status" name="accountStatus" [(ngModel)]="accountStatus" class="mn-sa-select">
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                        <option value="SUSPENDED">Suspended</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                    </div>
                  </div>
                  <div class="mn-sa-modal-actions" style="margin-top: 16px;">
                    <button type="button" class="mn-sa-btn-view" (click)="editModalOpen.set(false)">Cancel</button>
                    <button type="submit" class="mn-sa-save-btn" [disabled]="isSubmitting()">
                      {{ isSubmitting() ? 'Saving...' : 'Save Changes' }}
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
  styles: [`
    .mn-owner-actions { display: inline-flex; align-items: center; gap: 6px; flex-wrap: nowrap; }
    .mn-owner-act { padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; line-height: 1.2; cursor: pointer; border: 1px solid transparent; transition: all .15s ease; }
    .mn-owner-act.is-edit { background: rgba(37,99,235,.08); color: #2563eb; border-color: rgba(37,99,235,.25); }
    .mn-owner-act.is-edit:hover { background: #2563eb; color: #fff; }
    .mn-owner-act.is-active { background: rgba(16,185,129,.1); color: #059669; border-color: rgba(16,185,129,.28); }
    .mn-owner-act.is-active:hover { background: #059669; color: #fff; }
    .mn-owner-act.is-suspend { background: rgba(245,158,11,.12); color: #d97706; border-color: rgba(245,158,11,.3); }
    .mn-owner-act.is-suspend:hover { background: #d97706; color: #fff; }
    .mn-owner-act.is-delete { background: rgba(239,68,68,.1); color: #dc2626; border-color: rgba(239,68,68,.28); }
    .mn-owner-act.is-delete:hover { background: #dc2626; color: #fff; }
  `],
})
export class OwnerUsersPage implements OnInit {
  readonly sidebarLinks = OWNER_SIDEBAR_LINKS;
  readonly createModalOpen = signal(false);
  readonly editModalOpen = signal(false);
  readonly isSubmitting = signal(false);

  searchTerm = '';
  editingUserId = '';
  fullName = '';
  email = '';
  mobile = '';
  branchId = '';
  departmentId = '';
  temporaryPassword = '';
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'REJECTED' = 'ACTIVE';

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
    private readonly http: HttpClient,
    private readonly toast: ToastService,
    private readonly alertCtrl: AlertController,
  ) {}

  ngOnInit(): void {
    void this.platformData.loadOrgUsersApi();
    void this.platformData.loadBranchesApi();
    void this.platformData.loadDepartmentsApi();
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
        accountStatus: this.accountStatus === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE',
      });
      if (res.success) {
        this.createModalOpen.set(false);
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }

  openEditModal(u: OrgUserItem): void {
    this.editingUserId = u.userId;
    this.fullName = u.fullName;
    this.mobile = (u as any).mobile || '';
    this.branchId = u.branch?.id || '';
    this.departmentId = u.department?.id || '';
    this.accountStatus = (u.accountStatus as any) || 'ACTIVE';
    this.editModalOpen.set(true);
  }

  async onEditSubmit(): Promise<void> {
    if (!this.fullName.trim()) {
      this.toast.error('Full Name is required.');
      return;
    }
    this.isSubmitting.set(true);
    try {
      await firstValueFrom(
        this.http.patch(`${API_BASE_URL}/users/${this.editingUserId}`, {
          fullName: this.fullName.trim(),
          ...(this.mobile.trim() ? { mobileNumber: this.mobile.trim() } : {}),
          ...(this.branchId ? { branchId: this.branchId } : {}),
          ...(this.departmentId ? { departmentId: this.departmentId } : {}),
          accountStatus: this.accountStatus,
        }),
      );
      this.toast.success('Member updated successfully.');
      this.editModalOpen.set(false);
      await this.platformData.loadOrgUsersApi();
    } catch (err: any) {
      this.toast.error(err?.error?.message || 'Failed to update member.');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  async setStatus(u: OrgUserItem, status: 'ACTIVE' | 'SUSPENDED' | 'REJECTED'): Promise<void> {
    try {
      await firstValueFrom(
        this.http.patch(`${API_BASE_URL}/users/${u.userId}`, { accountStatus: status }),
      );
      this.toast.success(`${u.fullName} marked as ${status}.`);
      await this.platformData.loadOrgUsersApi();
    } catch (err: any) {
      this.toast.error(err?.error?.message || 'Failed to update status.');
    }
  }

  async deleteUser(u: OrgUserItem): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Confirm Delete',
      message: `Do you want to delete ${u.fullName} (${u.email})?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            void this.performDeleteUser(u);
          },
        },
      ],
    });
    await alert.present();
  }

  private async performDeleteUser(u: OrgUserItem): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/users/${u.userId}`));
      this.toast.success(`${u.fullName} deleted.`);
      await this.platformData.loadOrgUsersApi();
    } catch (err: any) {
      this.toast.error(err?.error?.message || 'Failed to delete user.');
    }
  }
}
