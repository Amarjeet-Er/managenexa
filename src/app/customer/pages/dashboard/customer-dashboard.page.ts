import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { CustomerOverviewComponent } from '../../components/customer-overview.component';

@Component({
  selector: 'app-customer-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, CustomerOverviewComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell>
        <app-customer-overview
          [roleLabel]="user.roleLabel"
          [orgName]="user.organizationName"
          [orgType]="authService.getOrgConfig().label"
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class CustomerDashboardPage {
  constructor(readonly authService: AuthService) {}
}
