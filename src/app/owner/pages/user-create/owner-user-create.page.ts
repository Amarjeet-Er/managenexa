import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { PlatformDataService } from '../../../auth/services/platform-data.service';
import { ToastService } from '../../../shared/services/toast.service';
import { OWNER_SIDEBAR_LINKS } from '../../owner.routes';

@Component({
  selector: 'app-owner-user-create-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser(); as owner) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <div class="mn-sa-hero">
            <div class="mn-sa-hero-left">
              <span class="mn-sa-hero-pill">
                <span class="mn-sa-live-dot" aria-hidden="true"></span>
                {{ owner.organizationName }} &bull; Admin Onboarding
              </span>
              <h2>Create Admin Account</h2>
              <p>Register an Admin who will manage daily operations and internal members for your organization.</p>
            </div>
            <div class="mn-sa-hero-actions">
              <a routerLink="/owner/users" class="mn-sa-hero-btn is-secondary">&larr; Back to Users</a>
            </div>
          </div>

          <div class="mn-sa-card">
            <form class="mn-sa-form" (ngSubmit)="onSubmit()" novalidate>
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

              <div class="mn-sa-settings-foot">
                <button type="submit" class="mn-sa-save-btn" [disabled]="isSubmitting()">
                  {{ isSubmitting() ? 'Creating...' : 'Create Admin Account' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class OwnerUserCreatePage implements OnInit {
  readonly sidebarLinks = OWNER_SIDEBAR_LINKS;
  readonly isSubmitting = signal(false);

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
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    void this.platformData.loadBranchesApi();
    void this.platformData.loadDepartmentsApi();
  }

  async onSubmit(): Promise<void> {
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
        setTimeout(() => void this.router.navigate(['/owner/users']), 500);
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
