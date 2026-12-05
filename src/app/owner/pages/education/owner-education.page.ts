import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { EducationWorkspaceComponent } from '../../../education/education-workspace.component';
import { OWNER_SIDEBAR_LINKS } from '../../owner.routes';

type OwnerEduTab =
  | 'units'
  | 'attendance'
  | 'exams'
  | 'fees'
  | 'staffAttendance'
  | 'doubts'
  | 'campusOps';

@Component({
  selector: 'app-owner-education-page',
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
export class OwnerEducationPage implements OnInit {
  readonly sidebarLinks = OWNER_SIDEBAR_LINKS;
  readonly tab = signal<OwnerEduTab>('units');

  constructor(
    readonly authService: AuthService,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const t = d['tab'] as OwnerEduTab | undefined;
      if (t) {
        this.tab.set(t);
      }
    });
  }
}
