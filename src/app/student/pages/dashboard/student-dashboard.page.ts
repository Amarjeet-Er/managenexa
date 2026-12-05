import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { EducationWorkspaceComponent } from '../../../education/education-workspace.component';
import { IndustryRoleWorkspaceComponent } from '../../../shared/components/industry-role-workspace.component';

@Component({
  selector: 'app-student-dashboard-page',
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
          <app-education-workspace mode="student" [navSection]="activeSection()" />
        } @else {
          <app-industry-role-workspace
            roleKey="student"
            headline="Student Learning Portal"
            description="View your courses, attendance records, timetables, fee status, and examination updates."
          />
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class StudentDashboardPage {
  readonly eduNavItems = ['My Classes', 'Live Classes', 'Timetable', 'My Attendance', 'Assignments', 'Study Materials', 'Exams & Results', 'Doubts & Q&A', 'Library', 'My Fees', 'My Work', 'Notices', 'Approvals', 'My Responsibilities'];
  readonly activeSection = signal('My Classes');

  constructor(readonly authService: AuthService) {}
}
