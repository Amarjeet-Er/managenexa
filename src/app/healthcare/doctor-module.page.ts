import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { RoleDashboardShellComponent } from '../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthUser } from '../auth/models/auth.model';
import { AuthService } from '../auth/services/auth.service';
import { DoctorTab, DoctorWorkspaceComponent } from './doctor-workspace.component';
import { getHospitalSidebarLinks } from './hospital-sidebar.util';

@Component({
  selector: 'app-doctor-module-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, DoctorWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinksFor(user)" [hideDefaultOrgPanels]="true">
        <app-doctor-workspace [initialTab]="tab()" />
      </app-role-dashboard-shell>
    }
  `,
})
export class DoctorModulePage implements OnInit {
  readonly tab = signal<DoctorTab>('overview');

  constructor(
    readonly authService: AuthService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const t = d['tab'] as DoctorTab | undefined;
      if (t) this.tab.set(t);
    });
  }

  sidebarLinksFor(user: AuthUser) {
    return getHospitalSidebarLinks(user);
  }
}
