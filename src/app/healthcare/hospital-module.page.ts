import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ADMIN_SIDEBAR_LINKS } from '../admin/admin.routes';
import { RoleDashboardShellComponent } from '../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../auth/services/auth.service';
import { AuthUser } from '../auth/models/auth.model';
import { MANAGER_SIDEBAR_LINKS } from '../manager/manager.routes';
import { OWNER_SIDEBAR_LINKS } from '../owner/owner.routes';
import { HealthcareTab, HealthcareWorkspaceComponent } from './healthcare-workspace.component';
import { getHospitalSidebarLinks } from './hospital-sidebar.util';

@Component({
  selector: 'app-hospital-module-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, HealthcareWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinksFor(user)" [hideDefaultOrgPanels]="true">
        @if (user.organizationType === 'hospital') {
          <app-healthcare-workspace [initialTab]="tab()" />
        } @else {
          <div class="mn-sa-card">
            <h3>Hospital Module Unavailable</h3>
            <p>This workspace is only enabled for Healthcare &amp; Hospital organizations.</p>
          </div>
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class HospitalModulePage implements OnInit {
  readonly tab = signal<HealthcareTab>('patients');

  constructor(
    readonly authService: AuthService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const t = d['tab'] as HealthcareTab | undefined;
      if (t) {
        this.tab.set(t);
      }
    });
  }

  sidebarLinksFor(user: AuthUser) {
    if (user.role === 'owner') return OWNER_SIDEBAR_LINKS;
    if (user.role === 'admin') return ADMIN_SIDEBAR_LINKS;
    if (user.role === 'manager') return MANAGER_SIDEBAR_LINKS;
    return getHospitalSidebarLinks(user);
  }
}
