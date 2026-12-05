import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { OrganizationType } from '../../../auth/models/auth.model';
import { AuthService } from '../../../auth/services/auth.service';
import { OrgUserItem, PlatformDataService } from '../../../auth/services/platform-data.service';
import { ToastService } from '../../../shared/services/toast.service';
import { ADMIN_SIDEBAR_LINKS } from '../../admin.routes';

interface MemberRoleOption {
  label: string;
  roleKey: string;
  description?: string;
}

const ADMIN_CREATABLE_ROLES: Record<OrganizationType, MemberRoleOption[]> = {
  education: [
    { label: 'Teacher', roleKey: 'TEACHER' },
    { label: 'Student', roleKey: 'STUDENT' },
    { label: 'Parent', roleKey: 'PARENT' },
    { label: 'Principal / Manager', roleKey: 'MANAGER' },
    { label: 'HOD / Dept Manager', roleKey: 'DEPARTMENT_MANAGER' },
    { label: 'HR Manager', roleKey: 'HR_MANAGER' },
    { label: 'Accountant', roleKey: 'ACCOUNTANT' },
    { label: 'Receptionist', roleKey: 'RECEPTIONIST' },
    { label: 'Staff / Librarian', roleKey: 'STAFF' },
  ],
  company: [
    { label: 'HR Manager', roleKey: 'HR_MANAGER' },
    { label: 'Department Manager', roleKey: 'DEPARTMENT_MANAGER' },
    { label: 'Manager', roleKey: 'MANAGER' },
    { label: 'Employee', roleKey: 'EMPLOYEE' },
    { label: 'Accountant', roleKey: 'ACCOUNTANT' },
    { label: 'Staff', roleKey: 'STAFF' },
    { label: 'Customer', roleKey: 'CUSTOMER' },
  ],
  business: [
    { label: 'Manager', roleKey: 'MANAGER' },
    { label: 'Cashier', roleKey: 'CASHIER' },
    { label: 'Employee', roleKey: 'EMPLOYEE' },
    { label: 'Accountant', roleKey: 'ACCOUNTANT' },
    { label: 'Staff', roleKey: 'STAFF' },
    { label: 'Customer', roleKey: 'CUSTOMER' },
  ],
  factory: [
    { label: 'Manager', roleKey: 'MANAGER' },
    { label: 'Department Manager', roleKey: 'DEPARTMENT_MANAGER' },
    { label: 'Supervisor', roleKey: 'SUPERVISOR' },
    { label: 'Worker', roleKey: 'WORKER' },
    { label: 'Employee', roleKey: 'EMPLOYEE' },
    { label: 'Accountant', roleKey: 'ACCOUNTANT' },
    { label: 'Staff', roleKey: 'STAFF' },
  ],
  hospital: [
    { label: 'Doctor', roleKey: 'DOCTOR' },
    { label: 'Nurse', roleKey: 'NURSE' },
    { label: 'Compounder', roleKey: 'COMPOUNDER' },
    { label: 'Receptionist', roleKey: 'RECEPTIONIST' },
    { label: 'Pharmacist', roleKey: 'PHARMACIST' },
    { label: 'Lab Technician', roleKey: 'LAB_TECHNICIAN' },
    { label: 'Radiologist', roleKey: 'RADIOLOGIST' },
    { label: 'Accountant', roleKey: 'ACCOUNTANT' },
    { label: 'Cashier', roleKey: 'CASHIER' },
    { label: 'HR Manager', roleKey: 'HR_MANAGER' },
    { label: 'Hospital Manager', roleKey: 'MANAGER' },
    { label: 'Staff / Employee', roleKey: 'STAFF' },
    { label: 'Patient', roleKey: 'PATIENT' },
  ],
  other: [
    { label: 'Manager', roleKey: 'MANAGER' },
    { label: 'Employee', roleKey: 'EMPLOYEE' },
    { label: 'Staff', roleKey: 'STAFF' },
    { label: 'Customer', roleKey: 'CUSTOMER' },
  ],
};

@Component({
  selector: 'app-admin-users-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser(); as admin) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>{{ directoryLabel }} ({{ filteredMembers.length }})</h3>
                <p>Strictly scoped to {{ admin.organizationName }}.</p>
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
                <button type="button" class="mn-sa-save-btn" (click)="openCreateModal()">
                  + {{ addUserLabel }}
                </button>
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
                    <th>Actions</th>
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
                      <td>
                        <div class="mn-sa-action-row">
                          <button type="button" class="mn-sa-btn-view" (click)="openRoleModal(u)">
                            Edit Role
                          </button>
                          <button
                            type="button"
                            [class]="u.accountStatus === 'ACTIVE' ? 'mn-sa-btn-suspend' : 'mn-sa-btn-approve'"
                            (click)="toggleStatus(u)"
                          >
                            {{ u.accountStatus === 'ACTIVE' ? 'Deactivate' : 'Activate' }}
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="mn-sa-empty">
                        No members found. Click "+ {{ addUserLabel }}" to add one.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Create Member Modal -->
          @if (createModalOpen()) {
            <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="createModalOpen.set(false)">
              <div class="mn-sa-modal" style="max-width: 680px;" (click)="$event.stopPropagation()">
                <h3>{{ addUserLabel }}</h3>
                <p>Create an industry-valid account in PostgreSQL for {{ admin.organizationName }}.</p>
                <form class="mn-sa-form" (ngSubmit)="onCreateSubmit()" novalidate style="margin-top: 12px;">
                  <div class="mn-sa-form-grid">
                    <div class="mn-sa-field">
                      <label for="am-name">Full Name</label>
                      <input id="am-name" name="fullName" type="text" required [(ngModel)]="fullName" class="mn-sa-input" placeholder="Enter full name" />
                    </div>

                    <div class="mn-sa-field">
                      <label for="am-email">Email Address</label>
                      <input id="am-email" name="email" type="email" required [(ngModel)]="email" class="mn-sa-input" placeholder="Enter email address" />
                    </div>

                    <div class="mn-sa-field">
                      <label for="am-mobile">Mobile Number</label>
                      <input id="am-mobile" name="mobile" type="tel" required [(ngModel)]="mobile" class="mn-sa-input" placeholder="Enter mobile number" />
                    </div>

                    <div class="mn-sa-field">
                      <label for="am-role">Member Role ({{ authService.getOrgConfig().label }})</label>
                      <select id="am-role" name="createRoleKey" [(ngModel)]="createRoleKey" class="mn-sa-select">
                        @for (opt of roleOptions; track opt.roleKey) {
                          <option [value]="opt.roleKey">{{ opt.label }}</option>
                        }
                      </select>
                      @if (selectedRoleDescription) {
                        <small class="mn-sa-muted-lbl" style="display: block; margin-top: 6px;">{{ selectedRoleDescription }}</small>
                      }
                    </div>

                    <div class="mn-sa-field">
                      <label for="am-branch">Branch (Optional)</label>
                      <select id="am-branch" name="branchId" [(ngModel)]="branchId" class="mn-sa-select">
                        <option value="">Default / Main</option>
                        @for (b of platformData.orgBranches(); track b.id) {
                          <option [value]="b.id">{{ b.name }}</option>
                        }
                      </select>
                    </div>

                    <div class="mn-sa-field">
                      <label for="am-dept">Department (Optional)</label>
                      <select id="am-dept" name="departmentId" [(ngModel)]="departmentId" class="mn-sa-select">
                        <option value="">General</option>
                        @for (d of platformData.orgDepartments(); track d.id) {
                          <option [value]="d.id">{{ d.name }}</option>
                        }
                      </select>
                    </div>

                    <div class="mn-sa-field">
                      <label for="am-pass">Temporary Password</label>
                      <input id="am-pass" name="temporaryPassword" type="password" required minlength="8" [(ngModel)]="temporaryPassword" class="mn-sa-input" placeholder="Min. 8 characters" />
                    </div>

                    <div class="mn-sa-field">
                      <label for="am-status">Account Status</label>
                      <select id="am-status" name="accountStatus" [(ngModel)]="accountStatus" class="mn-sa-select">
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                      </select>
                    </div>
                  </div>

                  <div class="mn-sa-modal-actions" style="margin-top: 16px;">
                    <button type="button" class="mn-sa-btn-view" (click)="createModalOpen.set(false)">Cancel</button>
                    <button type="submit" class="mn-sa-btn-approve" [disabled]="isSubmitting()">
                      {{ isSubmitting() ? 'Creating...' : 'Create Account' }}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          }

          <!-- Edit Role Modal -->
          @if (editingUser(); as target) {
            <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="editingUser.set(null)">
              <div class="mn-sa-modal" (click)="$event.stopPropagation()">
                <h3>Assign Role: {{ target.fullName }}</h3>
                <p>Select an industry-applicable role for {{ target.email }}.</p>
                <select class="mn-sa-select" [(ngModel)]="selectedRoleKey" style="width: 100%; margin: 12px 0;">
                  @for (role of assignableRoles; track role.id) {
                    <option [value]="role.key">{{ role.name }} ({{ role.key }})</option>
                  }
                </select>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="editingUser.set(null)">Cancel</button>
                  <button type="button" class="mn-sa-save-btn" [disabled]="isSavingRole()" (click)="saveRole()">
                    {{ isSavingRole() ? 'Saving...' : 'Save Role' }}
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class AdminUsersPage implements OnInit {
  readonly sidebarLinks = ADMIN_SIDEBAR_LINKS;
  readonly editingUser = signal<OrgUserItem | null>(null);
  readonly createModalOpen = signal(false);
  readonly isSubmitting = signal(false);
  readonly isSavingRole = signal(false);

  searchTerm = '';
  statusFilter = 'ALL';
  selectedRoleKey = '';

  fullName = '';
  email = '';
  mobile = '';
  createRoleKey = '';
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
    void this.platformData.loadOrgRolesApi();
    void this.platformData.loadBranchesApi();
    void this.platformData.loadDepartmentsApi();
    const first = this.roleOptions[0];
    if (first) {
      this.createRoleKey = first.roleKey;
    }
    this.route.queryParams.subscribe((params) => {
      if (params['action'] === 'create') {
        this.openCreateModal();
      }
    });
  }

  get roleOptions(): MemberRoleOption[] {
    const orgType = this.authService.getOrganizationType() ?? 'company';
    return ADMIN_CREATABLE_ROLES[orgType] ?? ADMIN_CREATABLE_ROLES.company;
  }

  get assignableRoles(): Array<{ id: string; key: string; name: string }> {
    const apiRoles = this.platformData
      .orgRoles()
      .filter((r) => r.key !== 'OWNER' && r.key !== 'SUPER_ADMIN');
    if (apiRoles.length > 0) {
      return apiRoles;
    }
    return this.roleOptions.map((opt) => ({
      id: opt.roleKey,
      key: opt.roleKey,
      name: opt.label,
    }));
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

  get selectedRoleDescription(): string {
    return this.roleOptions.find((o) => o.roleKey === this.createRoleKey)?.description ?? '';
  }

  get filteredMembers(): OrgUserItem[] {
    const q = this.searchTerm.trim().toLowerCase();
    return this.platformData
      .orgUsers()
      .filter((u) => !u.isOwner && !u.roles.includes('ADMIN'))
      .filter((u) => {
        const matchStatus = this.statusFilter === 'ALL' || u.accountStatus === this.statusFilter;
        const matchQuery =
          !q ||
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.roles.some((r) => r.toLowerCase().includes(q));
        return matchStatus && matchQuery;
      });
  }

  openCreateModal(): void {
    this.fullName = '';
    this.email = '';
    this.mobile = '';
    this.temporaryPassword = '';
    this.branchId = '';
    this.departmentId = '';
    this.accountStatus = 'ACTIVE';
    if (!this.createRoleKey && this.roleOptions[0]) {
      this.createRoleKey = this.roleOptions[0].roleKey;
    }
    this.createModalOpen.set(true);
  }

  async onCreateSubmit(): Promise<void> {
    if (!this.fullName.trim() || !this.email.trim() || !this.mobile.trim() || this.temporaryPassword.length < 8) {
      this.toast.error('Please fill Full Name, Email, Mobile (7+ chars), and an 8+ character password.');
      return;
    }

    const roleKey = this.createRoleKey || this.roleOptions[0]?.roleKey || 'EMPLOYEE';
    this.isSubmitting.set(true);
    try {
      const res = await this.platformData.createOrgUserApi({
        fullName: this.fullName,
        email: this.email,
        mobileNumber: this.mobile,
        roleKeys: [roleKey],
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

  openRoleModal(u: OrgUserItem): void {
    if (this.platformData.orgRoles().length === 0) {
      void this.platformData.loadOrgRolesApi();
    }
    this.editingUser.set(u);
    const currentKey = (u.roles[0] ?? '').toUpperCase();
    const matched = this.assignableRoles.find((r) => r.key.toUpperCase() === currentKey);
    this.selectedRoleKey = matched?.key ?? this.assignableRoles[0]?.key ?? 'EMPLOYEE';
  }

  async saveRole(): Promise<void> {
    const target = this.editingUser();
    if (!target) return;
    if (!this.selectedRoleKey) {
      this.toast.error('Please select a role to assign.');
      return;
    }
    this.isSavingRole.set(true);
    try {
      const ok = await this.platformData.assignUserRolesApi(target.userId, [this.selectedRoleKey]);
      if (ok) {
        this.editingUser.set(null);
      }
    } finally {
      this.isSavingRole.set(false);
    }
  }
}
