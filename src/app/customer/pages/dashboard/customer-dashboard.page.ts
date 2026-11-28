import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { IndustryRoleWorkspaceComponent } from '../../../shared/components/industry-role-workspace.component';

@Component({
  selector: 'app-customer-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, IndustryRoleWorkspaceComponent],
  template: `
    @if (authService.currentUser()) {
      <app-role-dashboard-shell [hideDefaultOrgPanels]="true">
        <app-industry-role-workspace
          roleKey="customer"
          headline="Client & Member Portal"
          description="Access appointments, invoices, orders, and live updates from your organization."
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class CustomerDashboardPage {
  constructor(readonly authService: AuthService) {}
}
