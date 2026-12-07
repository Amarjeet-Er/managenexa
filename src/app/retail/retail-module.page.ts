import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ADMIN_SIDEBAR_LINKS } from '../admin/admin.routes';
import { RoleDashboardShellComponent } from '../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthUser } from '../auth/models/auth.model';
import { AuthService } from '../auth/services/auth.service';
import { MANAGER_SIDEBAR_LINKS } from '../manager/manager.routes';
import { OWNER_SIDEBAR_LINKS } from '../owner/owner.routes';
import { getRetailSidebarLinks } from './retail-sidebar.util';
import { RetailTab, RetailWorkspaceComponent } from './retail-workspace.component';

@Component({
  selector: 'app-retail-module-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, RetailWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinksFor(user)" [hideDefaultOrgPanels]="true">
        @if (user.organizationType === 'business') {
          <app-retail-workspace [initialTab]="tab()" />
        } @else {
          <div class="mn-sa-card">
            <h3>Retail &amp; Commerce Module Unavailable</h3>
            <p>This workspace is only enabled for Retail &amp; Commerce organizations.</p>
          </div>
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class RetailModulePage implements OnInit {
  readonly tab = signal<RetailTab>('pos');

  constructor(
    readonly authService: AuthService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const t = d['tab'] as RetailTab | undefined;
      if (t) {
        this.tab.set(t);
      }
    });
  }

  sidebarLinksFor(user: AuthUser) {
    if (user.role === 'owner') return OWNER_SIDEBAR_LINKS;
    if (user.role === 'admin') return ADMIN_SIDEBAR_LINKS;
    if (user.role === 'manager') return MANAGER_SIDEBAR_LINKS;
    return getRetailSidebarLinks(user);
  }
}
