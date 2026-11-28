import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { OwnerOverviewComponent } from '../../components/owner-overview.component';

@Component({
  selector: 'app-owner-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, OwnerOverviewComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell>
        <app-owner-overview
          [roleLabel]="user.roleLabel"
          [orgName]="user.organizationName"
          [orgType]="authService.getOrgConfig().label"
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class OwnerDashboardPage {
  constructor(readonly authService: AuthService) {}
}
