import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { IndustryRoleWorkspaceComponent } from '../../../shared/components/industry-role-workspace.component';

@Component({
  selector: 'app-employee-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, IndustryRoleWorkspaceComponent],
  template: `
    @if (authService.currentUser()) {
      <app-role-dashboard-shell
        [hideDefaultOrgPanels]="true"
        [customNavItems]="customNavItems"
        [activeNav]="activeNav"
        (activeNavChange)="activeNav = $event"
      >
        <app-industry-role-workspace
          roleKey="employee"
          headline="Team Member Workspace"
          description="Access your assigned industry modules, schedules, tasks, and live organization updates."
          [selectedNav]="activeNav"
          (selectedNavChange)="activeNav = $event"
        />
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

  get customNavItems(): string[] | null {
    const user = this.authService.currentUser();
    if (user?.organizationType === 'hospital') {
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
