import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { SuperAdminOrganizationsComponent } from '../../components/super-admin-organizations.component';
import { SUPER_ADMIN_SIDEBAR_LINKS } from '../../super-admin.routes';

@Component({
  selector: 'app-super-admin-organizations-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, SuperAdminOrganizationsComponent],
  template: `
    @if (authService.currentUser()) {
      <app-role-dashboard-shell
        [sidebarLinks]="sidebarLinks"
        [hideDefaultOrgPanels]="true"
      >
        <app-super-admin-organizations />
      </app-role-dashboard-shell>
    }
  `,
})
export class SuperAdminOrganizationsPage {
  readonly sidebarLinks = SUPER_ADMIN_SIDEBAR_LINKS;

  constructor(readonly authService: AuthService) {}
}
