import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { DoctorWorkspaceComponent } from '../../../healthcare/doctor-workspace.component';
import { getHospitalSidebarLinks } from '../../../healthcare/hospital-sidebar.util';
import { HospitalStaffWorkspaceComponent } from '../../../healthcare/hospital-staff-workspace.component';
import { NurseWorkspaceComponent } from '../../../healthcare/nurse-workspace.component';
import { getOperationsSidebarLinks } from '../../../operations/operations-sidebar.util';
import { OperationsWorkspaceComponent } from '../../../operations/operations-workspace.component';
import { getRetailSidebarLinks } from '../../../retail/retail-sidebar.util';
import { RetailWorkspaceComponent } from '../../../retail/retail-workspace.component';
import { IndustryRoleWorkspaceComponent } from '../../../shared/components/industry-role-workspace.component';

@Component({
  selector: 'app-employee-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, IndustryRoleWorkspaceComponent, OperationsWorkspaceComponent, RetailWorkspaceComponent, DoctorWorkspaceComponent, NurseWorkspaceComponent, HospitalStaffWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell
        [hideDefaultOrgPanels]="true"
        [sidebarLinks]="user.organizationType === 'hospital' ? hospitalLinks(user) : user.organizationType === 'business' ? retailLinks(user) : isOperationsOrg(user) ? operationsLinks(user) : []"
        [customNavItems]="(user.organizationType === 'hospital' || user.organizationType === 'business' || isOperationsOrg(user)) ? null : customNavItems"
        [activeNav]="activeNav"
        (activeNavChange)="activeNav = $event"
      >
        @if (user.organizationType === 'hospital' && isDoctor(user)) {
          <app-doctor-workspace />
        } @else if (user.organizationType === 'hospital' && isNurse(user)) {
          <app-nurse-workspace />
        } @else if (user.organizationType === 'hospital' && isPharmacist(user)) {
          <app-hospital-staff-workspace mode="pharmacist" />
        } @else if (user.organizationType === 'hospital' && isLabTech(user)) {
          <app-hospital-staff-workspace mode="lab" />
        } @else if (user.organizationType === 'business') {
          <app-retail-workspace />
        } @else if (isOperationsOrg(user)) {
          <app-operations-workspace />
        } @else {
          <app-industry-role-workspace
            roleKey="employee"
            headline="Team Member Workspace"
            description="Access your assigned industry modules, schedules, tasks, and live organization updates."
            [selectedNav]="activeNav"
            (selectedNavChange)="activeNav = $event"
          />
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class EmployeeDashboardPage {
  activeNav = 'Overview';

  constructor(readonly authService: AuthService) {
    const navs = this.customNavItems;
    if (navs?.length) {
      this.activeNav = navs[0];
    }
  }

  hospitalLinks(user: any) {
    return getHospitalSidebarLinks(user);
  }

  isDoctor(user: any): boolean {
    return (user?.roleLabel || '').toUpperCase().replace(/\s+/g, '_') === 'DOCTOR';
  }

  isNurse(user: any): boolean {
    return (user?.roleLabel || '').toUpperCase().replace(/\s+/g, '_') === 'NURSE';
  }

  isPharmacist(user: any): boolean {
    return (user?.roleLabel || '').toUpperCase().replace(/\s+/g, '_') === 'PHARMACIST';
  }

  isLabTech(user: any): boolean {
    const l = (user?.roleLabel || '').toUpperCase().replace(/\s+/g, '_');
    return l === 'LAB_TECHNICIAN' || l === 'RADIOLOGIST';
  }

  retailLinks(user: any) {
    return getRetailSidebarLinks(user);
  }

  isOperationsOrg(user: any): boolean {
    return user?.organizationType === 'factory' || user?.organizationType === 'other' || user?.organizationType === 'company';
  }

  operationsLinks(user: any) {
    return getOperationsSidebarLinks(user);
  }

  get customNavItems(): string[] | null {
    const user = this.authService.currentUser();
    if (user?.organizationType === 'hospital') {
      const label = (user.roleLabel || '').toUpperCase().replace(/\s+/g, '_');
      if (label === 'DOCTOR') {
        return ['Overview', 'Appointments & Queue', 'OPD / Emergency / ICU', 'IPD & Wards', 'Operation Theatre', 'Lab & Radiology', 'Patients & MRN'];
      }
      if (label === 'NURSE') {
        return ['Overview', 'Patients & MRN', 'Appointments & Queue', 'OPD / Emergency / ICU', 'IPD & Wards', 'Blood Bank & Ops'];
      }
      if (label === 'PHARMACIST') {
        return ['Overview', 'Pharmacy (FEFO)', 'Patients & MRN', 'Billing & TPA'];
      }
      if (label === 'LAB_TECHNICIAN' || label === 'RADIOLOGIST') {
        return ['Overview', 'Lab & Radiology', 'Patients & MRN'];
      }
      if (label === 'STAFF') {
        return ['Overview', 'IPD & Wards', 'Blood Bank & Ops', 'Appointments & Queue'];
      }
      return [
        'Overview',
        'Patients & MRN',
        'Appointments & Queue',
        'OPD / Emergency / ICU',
        'IPD & Wards',
        'Operation Theatre',
        'Pharmacy (FEFO)',
        'Lab & Radiology',
        'Billing & TPA',
        'Blood Bank & Ops',
      ];
    }
    if (user?.organizationType === 'business') {
      return [
        'Overview',
        'POS Billing',
        'Products & Inventory',
        'Suppliers',
        'Customers & Credit',
        'Sales & Returns',
        'Expenses & Cash',
      ];
    }
    return null;
  }
}
