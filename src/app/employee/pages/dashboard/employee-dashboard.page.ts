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
      <app-role-dashboard-shell [hideDefaultOrgPanels]="true">
        <app-industry-role-workspace
          roleKey="employee"
          headline="Team Member Workspace"
          description="Access your assigned industry modules, schedules, tasks, and live organization updates."
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class EmployeeDashboardPage {
  constructor(readonly authService: AuthService) {}
}
