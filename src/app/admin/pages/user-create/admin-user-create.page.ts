import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { OrganizationType } from '../../../auth/models/auth.model';
import { AuthService } from '../../../auth/services/auth.service';
import { PlatformDataService } from '../../../auth/services/platform-data.service';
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
    { label: 'Accountant', roleKey: 'ACCOUNTANT' },
    { label: 'Staff', roleKey: 'STAFF' },
    { label: 'Manager', roleKey: 'MANAGER' },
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
  selector: 'app-admin-user-create-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser(); as admin) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <div class="mn-sa-hero">
            <div class="mn-sa-hero-left">
              <span class="mn-sa-hero-pill">
                <span class="mn-sa-live-dot" aria-hidden="true"></span>
                {{ admin.organizationName }} &bull; User Onboarding
              </span>
              <h2>{{ pageTitle }}</h2>
              <p>Create industry-valid user accounts in PostgreSQL.</p>
            </div>
            <div class="mn-sa-hero-actions">
              <a routerLink="/admin/users" class="mn-sa-hero-btn is-secondary">&larr; Back to Users</a>
            </div>
          </div>

          <div class="mn-sa-card">
            <form class="mn-sa-form" (ngSubmit)="onSubmit()" novalidate>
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
                  <select id="am-role" name="selectedRoleKey" [(ngModel)]="selectedRoleKey" class="mn-sa-select">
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

              <div class="mn-sa-settings-foot">
                <button type="submit" class="mn-sa-save-btn" [disabled]="isSubmitting()">
                  {{ isSubmitting() ? 'Creating...' : pageTitle }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class AdminUserCreatePage implements OnInit {
  readonly sidebarLinks = ADMIN_SIDEBAR_LINKS;
  readonly isSubmitting = signal(false);

  fullName = '';
  email = '';
  mobile = '';
  selectedRoleKey = '';
  branchId = '';
  departmentId = '';
  temporaryPassword = '';
  accountStatus: 'ACTIVE' | 'INACTIVE' = 'ACTIVE';

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
    private readonly toast: ToastService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    void this.platformData.loadBranchesApi();
    void this.platformData.loadDepartmentsApi();
    const first = this.roleOptions[0];
    if (first) {
      this.selectedRoleKey = first.roleKey;
    }
  }

  get roleOptions(): MemberRoleOption[] {
    const orgType = this.authService.getOrganizationType() ?? 'company';
    return ADMIN_CREATABLE_ROLES[orgType] ?? ADMIN_CREATABLE_ROLES.company;
  }

  get selectedRoleDescription(): string {
    return this.roleOptions.find((o) => o.roleKey === this.selectedRoleKey)?.description ?? '';
  }

  get pageTitle(): string {
    const t = this.authService.getOrganizationType();
    if (t === 'education') return 'Add Teacher / Student / Staff';
    if (t === 'hospital') return 'Add Doctor / Patient / Staff';
    if (t === 'factory') return 'Add Supervisor / Worker / Staff';
    return 'Add Employee / Manager / Staff';
  }

  async onSubmit(): Promise<void> {
    if (!this.fullName.trim() || !this.email.trim() || !this.mobile.trim() || this.temporaryPassword.length < 8) {
      this.toast.error('Please fill Full Name, Email, Mobile (7+ chars), and an 8+ character password.');
      return;
    }

    const roleKey = this.selectedRoleKey || this.roleOptions[0]?.roleKey || 'EMPLOYEE';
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
        setTimeout(() => void this.router.navigate(['/admin/users']), 500);
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
