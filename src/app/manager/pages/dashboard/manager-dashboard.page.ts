import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { ManagerOverviewComponent } from '../../components/manager-overview.component';

@Component({
  selector: 'app-manager-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, ManagerOverviewComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell>
        <app-manager-overview
          [roleLabel]="user.roleLabel"
          [orgName]="user.organizationName"
          [orgType]="authService.getOrgConfig().label"
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class ManagerDashboardPage {
  constructor(readonly authService: AuthService) {}
}
