import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { RoleDashboardShellComponent } from '../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthUser } from '../auth/models/auth.model';
import { AuthService } from '../auth/services/auth.service';
import { getHospitalSidebarLinks } from './hospital-sidebar.util';
import { NurseTab, NurseWorkspaceComponent } from './nurse-workspace.component';

@Component({
  selector: 'app-nurse-module-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, NurseWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinksFor(user)" [hideDefaultOrgPanels]="true">
        <app-nurse-workspace [initialTab]="tab()" />
      </app-role-dashboard-shell>
    }
  `,
})
export class NurseModulePage implements OnInit {
  readonly tab = signal<NurseTab>('overview');

  constructor(
    readonly authService: AuthService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const t = d['tab'] as NurseTab | undefined;
      if (t) this.tab.set(t);
    });
  }

  sidebarLinksFor(user: AuthUser) {
    return getHospitalSidebarLinks(user);
  }
}
