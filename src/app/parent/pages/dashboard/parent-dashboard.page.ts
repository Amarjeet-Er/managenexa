import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { EducationWorkspaceComponent } from '../../../education/education-workspace.component';
import { IndustryRoleWorkspaceComponent } from '../../../shared/components/industry-role-workspace.component';

@Component({
  selector: 'app-parent-dashboard-page',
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
          <app-education-workspace mode="parent" [navSection]="activeSection()" />
        } @else {
          <app-industry-role-workspace
            roleKey="parent"
            headline="Parent & Guardian Portal"
            description="Monitor academic progress, attendance updates, fee schedules, and institution notices."
          />
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class ParentDashboardPage {
  readonly eduNavItems = ['Enrolled Classes', 'Live Classes', 'Timetable', 'Attendance', 'Assignments', 'Exams & Results', 'Fees & Payments', 'Notices', 'Approvals', 'My Responsibilities'];
  readonly activeSection = signal('Enrolled Classes');

  constructor(readonly authService: AuthService) {}
}
