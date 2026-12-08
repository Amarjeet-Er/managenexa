import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ADMIN_SIDEBAR_LINKS } from '../admin/admin.routes';
import { RoleDashboardShellComponent } from '../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthUser } from '../auth/models/auth.model';
import { AuthService } from '../auth/services/auth.service';
import { MANAGER_SIDEBAR_LINKS } from '../manager/manager.routes';
import { OWNER_SIDEBAR_LINKS } from '../owner/owner.routes';
import { getOperationsSidebarLinks } from './operations-sidebar.util';
import { OperationsTab, OperationsWorkspaceComponent } from './operations-workspace.component';

@Component({
  selector: 'app-operations-module-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, OperationsWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinksFor(user)" [hideDefaultOrgPanels]="true">
        <app-operations-workspace [initialTab]="tab()" />
      </app-role-dashboard-shell>
    }
  `,
})
export class OperationsModulePage implements OnInit {
  readonly tab = signal<OperationsTab>('tasks');

  constructor(
    readonly authService: AuthService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const t = d['tab'] as OperationsTab | undefined;
      if (t) {
        this.tab.set(t);
      }
    });
  }

  sidebarLinksFor(user: AuthUser) {
    if (user.role === 'owner') return OWNER_SIDEBAR_LINKS;
    if (user.role === 'admin') return ADMIN_SIDEBAR_LINKS;
    if (user.role === 'manager') return MANAGER_SIDEBAR_LINKS;
    return getOperationsSidebarLinks(user);
  }
}
