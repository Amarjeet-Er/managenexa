import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { getHospitalSidebarLinks } from '../../../healthcare/hospital-sidebar.util';
import { IndustryRoleWorkspaceComponent } from '../../../shared/components/industry-role-workspace.component';

@Component({
  selector: 'app-customer-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, IndustryRoleWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell
        [hideDefaultOrgPanels]="true"
        [sidebarLinks]="user.organizationType === 'hospital' ? hospitalLinks(user) : []"
        [customNavItems]="user.organizationType === 'hospital' ? null : customNavItems"
        [activeNav]="activeNav"
        (activeNavChange)="activeNav = $event"
      >
        <app-industry-role-workspace
          roleKey="customer"
          [headline]="user.organizationType === 'hospital' ? 'Patient Portal' : 'Client & Member Portal'"
          [description]="
            user.organizationType === 'hospital'
              ? 'Book your OPD token, check lab reports, and view hospital bills.'
              : 'Access appointments, invoices, orders, and live updates from your organization.'
          "
          [selectedNav]="activeNav"
          (selectedNavChange)="activeNav = $event"
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class CustomerDashboardPage {
  activeNav = '';

  constructor(readonly authService: AuthService) {
    const navs = this.customNavItems;
    if (navs?.length) {
      this.activeNav = navs[0];
    }
  }

  hospitalLinks(user: any) {
    return getHospitalSidebarLinks(user);
  }

  get customNavItems(): string[] | null {
    const user = this.authService.currentUser();
    if (user?.organizationType === 'hospital') {
      return ['My Appointments & Token', 'My Prescriptions & Visits', 'My Lab Reports', 'My Bills'];
    }
    if (user?.organizationType === 'business') {
      return ['Overview', 'Products & Inventory', 'Sales & Returns'];
    }
    return null;
  }
}
