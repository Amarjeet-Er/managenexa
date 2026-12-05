import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { SuperAdminOverviewComponent } from '../../components/super-admin-overview.component';
import { SUPER_ADMIN_SIDEBAR_LINKS } from '../../super-admin.routes';

@Component({
  selector: 'app-super-admin-dashboard-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, SuperAdminOverviewComponent],
  template: `
    @if (authService.currentUser()) {
      <app-role-dashboard-shell
        [sidebarLinks]="sidebarLinks"
        [hideDefaultOrgPanels]="true"
      >
        <app-super-admin-overview
          [activeSection]="activeSection"
          (activeSectionChange)="onSectionChange($event)"
        />
      </app-role-dashboard-shell>
    }
  `,
})
export class SuperAdminDashboardPage implements OnInit {
  readonly sidebarLinks = SUPER_ADMIN_SIDEBAR_LINKS;
  activeSection = 'Dashboard';

  constructor(
    readonly authService: AuthService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      if (d['section']) {
        this.activeSection = d['section'];
      }
    });
  }

  onSectionChange(section: string): void {
    this.activeSection = section;
    const match = this.sidebarLinks.find((l) => l.label === section);
    if (match) {
      void this.router.navigateByUrl(match.route);
    }
  }
}
