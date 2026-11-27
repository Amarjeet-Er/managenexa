import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { SuperAdminOverviewComponent } from '../../components/super-admin-overview.component';

@Component({
  selector: 'app-super-admin-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, SuperAdminOverviewComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell>
        <app-super-admin-overview
          [roleLabel]="user.roleLabel"
          [orgName]="user.organizationName"
          [orgType]="authService.getOrgConfig().label"
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class SuperAdminDashboardPage {
  constructor(readonly authService: AuthService) {}
}
