import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { EducationWorkspaceComponent } from '../../../education/education-workspace.component';
import { MANAGER_SIDEBAR_LINKS } from '../../manager.routes';

@Component({
  selector: 'app-manager-education-page',
  standalone: true,
  imports: [CommonModule, RoleDashboardShellComponent, EducationWorkspaceComponent],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        @if (user.organizationType === 'education') {
          <app-education-workspace mode="admin" />
        } @else {
          <div class="mn-sa-card">
            <h3>Education Operations</h3>
            <p>Education operations are only active for Education organizations (School, College, Coaching Institute).</p>
          </div>
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class ManagerEducationPage {
  readonly sidebarLinks = MANAGER_SIDEBAR_LINKS;

  constructor(readonly authService: AuthService) {}
}
