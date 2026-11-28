import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { EducationWorkspaceComponent } from '../../../education/education-workspace.component';
import { ADMIN_SIDEBAR_LINKS } from '../../admin.routes';

@Component({
  selector: 'app-admin-education-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, EducationWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        @if (user.organizationType === 'education') {
          <app-education-workspace mode="admin" [initialTab]="tab()" />
        } @else {
          <div class="mn-sa-card">
            <h3>Education Module Unavailable</h3>
            <p>This workspace is only enabled for Education organizations (School, College, Coaching Institute).</p>
          </div>
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class AdminEducationPage implements OnInit {
  readonly sidebarLinks = ADMIN_SIDEBAR_LINKS;
  readonly tab = signal<'units' | 'attendance' | 'exams' | 'fees'>('units');

  constructor(
    readonly authService: AuthService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const t = d['tab'] as 'units' | 'attendance' | 'exams' | 'fees' | undefined;
      if (t) {
        this.tab.set(t);
      }
    });
  }
}
