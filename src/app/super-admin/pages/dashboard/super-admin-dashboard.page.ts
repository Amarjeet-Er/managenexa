import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import {
  SUPER_ADMIN_NAV_ITEMS,
  SuperAdminOverviewComponent,
} from '../../components/super-admin-overview.component';

@Component({
  selector: 'app-super-admin-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, SuperAdminOverviewComponent],
  template: `
    @if (authService.currentUser()) {
      <app-role-dashboard-shell
        [customNavItems]="navItems"
        [activeNav]="activeSection"
        [hideDefaultOrgPanels]="true"
        (activeNavChange)="activeSection = $event"
      >
        <app-super-admin-overview
          [activeSection]="activeSection"
          (activeSectionChange)="activeSection = $event"
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class SuperAdminDashboardPage {
  readonly navItems = SUPER_ADMIN_NAV_ITEMS;
  activeSection = 'Platform Overview';

  constructor(readonly authService: AuthService) {}
}
