import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { AdminOverviewComponent } from '../../components/admin-overview.component';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, AdminOverviewComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell>
        <app-admin-overview
          [roleLabel]="user.roleLabel"
          [orgName]="user.organizationName"
          [orgType]="authService.getOrgConfig().label"
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class AdminDashboardPage {
  constructor(readonly authService: AuthService) {}
}
