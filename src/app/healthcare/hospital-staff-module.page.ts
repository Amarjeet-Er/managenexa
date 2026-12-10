import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { RoleDashboardShellComponent } from '../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthUser } from '../auth/models/auth.model';
import { AuthService } from '../auth/services/auth.service';
import { getHospitalSidebarLinks } from './hospital-sidebar.util';
import { HospitalStaffWorkspaceComponent, StaffRoleMode } from './hospital-staff-workspace.component';

@Component({
  selector: 'app-hospital-staff-module-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, HospitalStaffWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinksFor(user)" [hideDefaultOrgPanels]="true">
        <app-hospital-staff-workspace [mode]="mode()" [initialTab]="tab()" />
      </app-role-dashboard-shell>
    }
  `,
})
export class HospitalStaffModulePage implements OnInit {
  readonly mode = signal<StaffRoleMode>('receptionist');
  readonly tab = signal<string>('overview');

  constructor(
    readonly authService: AuthService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      if (d['mode']) this.mode.set(d['mode'] as StaffRoleMode);
      if (d['tab']) this.tab.set(String(d['tab']));
    });
  }

  sidebarLinksFor(user: AuthUser) {
    return getHospitalSidebarLinks(user);
  }
}
