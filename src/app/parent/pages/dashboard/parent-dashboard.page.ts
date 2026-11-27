import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { ParentOverviewComponent } from '../../components/parent-overview.component';

@Component({
  selector: 'app-parent-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, ParentOverviewComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell>
        <app-parent-overview
          [roleLabel]="user.roleLabel"
          [orgName]="user.organizationName"
          [orgType]="authService.getOrgConfig().label"
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class ParentDashboardPage {
  constructor(readonly authService: AuthService) {}
}
