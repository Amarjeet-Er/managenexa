import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { StudentOverviewComponent } from '../../components/student-overview.component';

@Component({
  selector: 'app-student-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, StudentOverviewComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell>
        <app-student-overview
          [roleLabel]="user.roleLabel"
          [orgName]="user.organizationName"
          [orgType]="authService.getOrgConfig().label"
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class StudentDashboardPage {
  constructor(readonly authService: AuthService) {}
}
