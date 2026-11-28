import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { EducationWorkspaceComponent } from '../../../education/education-workspace.component';
import { IndustryRoleWorkspaceComponent } from '../../../shared/components/industry-role-workspace.component';

@Component({
  selector: 'app-staff-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    RoleDashboardShellComponent,
    EducationWorkspaceComponent,
    IndustryRoleWorkspaceComponent,
  ],
  template: `
    @if (authService.currentUser(); as user) {
      <app-role-dashboard-shell
        [hideDefaultOrgPanels]="true"
        [customNavItems]="user.organizationType === 'education' ? eduNavItems : null"
        [activeNav]="activeSection()"
        (activeNavChange)="activeSection.set($event)"
      >
        @if (user.organizationType === 'education') {
          <app-education-workspace mode="accountant" [navSection]="activeSection()" />
        } @else {
          <app-industry-role-workspace
            roleKey="staff"
            headline="Operations & Front Desk Portal"
            description="Handle billing, accounting, reception, and daily operational support across your branch."
          />
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class StaffDashboardPage {
  readonly eduNavItems = ['Fees & Billing', 'Student Directory'];
  readonly activeSection = signal('Fees & Billing');

  constructor(readonly authService: AuthService) {}
}
