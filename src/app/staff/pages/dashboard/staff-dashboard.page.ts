import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthUser } from '../../../auth/models/auth.model';
import { AuthService } from '../../../auth/services/auth.service';
import { EducationWorkspaceComponent } from '../../../education/education-workspace.component';
import { getHospitalSidebarLinks } from '../../../healthcare/hospital-sidebar.util';
import { HospitalStaffWorkspaceComponent } from '../../../healthcare/hospital-staff-workspace.component';
import { getOperationsSidebarLinks } from '../../../operations/operations-sidebar.util';
import { OperationsWorkspaceComponent } from '../../../operations/operations-workspace.component';
import { getRetailSidebarLinks } from '../../../retail/retail-sidebar.util';
import { RetailWorkspaceComponent } from '../../../retail/retail-workspace.component';
import { IndustryRoleWorkspaceComponent } from '../../../shared/components/industry-role-workspace.component';

@Component({
  selector: 'app-staff-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    RoleDashboardShellComponent,
    EducationWorkspaceComponent,
    RetailWorkspaceComponent,
    OperationsWorkspaceComponent,
    HospitalStaffWorkspaceComponent,
    IndustryRoleWorkspaceComponent,
  ],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell
        [hideDefaultOrgPanels]="true"
        [sidebarLinks]="user.organizationType === 'hospital' ? hospitalLinks(user) : user.organizationType === 'business' ? retailLinks(user) : isOperationsOrg(user) ? operationsLinks(user) : []"
        [customNavItems]="user.organizationType === 'education' ? getNavItems(user) : null"
        [activeNav]="activeSection() || getNavItems(user)[0]"
        (activeNavChange)="activeSection.set($event)"
      >
        @if (user.organizationType === 'hospital' && isReceptionist(user)) {
          <app-hospital-staff-workspace mode="receptionist" />
        } @else if (user.organizationType === 'hospital' && isAccountant(user)) {
          <app-hospital-staff-workspace mode="accountant" />
        } @else if (user.organizationType === 'education') {
          <app-education-workspace
            [mode]="isAccountant(user) ? 'accountant' : 'staff'"
            [navSection]="activeSection() || getNavItems(user)[0]"
          />
        } @else if (user.organizationType === 'business') {
          <app-retail-workspace />
        } @else if (isOperationsOrg(user)) {
          <app-operations-workspace />
        } @else {
          <app-industry-role-workspace
            roleKey="staff"
            headline="Operations & Front Desk Portal"
            description="Handle billing, accounting, reception, and daily operational support across your branch."
            [selectedNav]="activeSection() || getNavItems(user)[0]"
            (selectedNavChange)="activeSection.set($event)"
          />
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class StaffDashboardPage {
  readonly accountantNavItems = ['Fees & Billing', 'Expenses', 'Student Directory', 'My Work', 'Notices', 'Approvals', 'My Responsibilities'];
  readonly staffNavItems = ['Admissions', 'Library', 'Transport & Hostel', 'Notices', 'Timetable', 'Student Directory', 'Fees & Billing', 'My Work', 'Approvals', 'My Responsibilities'];
  readonly activeSection = signal('');

  constructor(readonly authService: AuthService) {}

  isAccountant(user: AuthUser): boolean {
    return user.roleLabel.toLowerCase().includes('accountant');
  }

  isReceptionist(user: AuthUser): boolean {
    return user.roleLabel.toLowerCase().includes('receptionist');
  }

  hospitalLinks(user: AuthUser) {
    return getHospitalSidebarLinks(user);
  }

  retailLinks(user: AuthUser) {
    return getRetailSidebarLinks(user);
  }

  isOperationsOrg(user: AuthUser): boolean {
    return user.organizationType === 'factory' || user.organizationType === 'other' || user.organizationType === 'company';
  }

  operationsLinks(user: AuthUser) {
    return getOperationsSidebarLinks(user);
  }

  getNavItems(user: AuthUser): string[] {
    if (user.organizationType === 'hospital') {
      const label = (user.roleLabel || '').toUpperCase().replace(/\s+/g, '_');
      if (label === 'RECEPTIONIST') {
        return ['Overview', 'Patients & MRN', 'Appointments & Queue', 'Billing & TPA'];
      }
      if (label === 'COMPOUNDER') {
        return ['Overview', 'Patients & MRN', 'Appointments & Queue', 'Pharmacy (FEFO)', 'IPD & Wards', 'Billing & TPA'];
      }
      if (label === 'ACCOUNTANT' || label === 'CASHIER') {
        return ['Overview', 'Billing & TPA', 'Appointments & Queue', 'Patients & MRN'];
      }
      return ['Overview', 'IPD & Wards', 'Blood Bank & Ops', 'Appointments & Queue'];
    }
    return this.isAccountant(user) ? this.accountantNavItems : this.staffNavItems;
  }
}
