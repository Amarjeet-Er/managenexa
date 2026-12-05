import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { EducationWorkspaceComponent } from '../../../education/education-workspace.component';
import { IndustryRoleWorkspaceComponent } from '../../../shared/components/industry-role-workspace.component';

@Component({
  selector: 'app-teacher-dashboard-page',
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
          <app-education-workspace mode="teacher" [navSection]="activeSection()" />
        } @else {
          <app-industry-role-workspace
            roleKey="teacher"
            headline="Faculty & Teaching Portal"
            description="Manage classes, batches, student attendance, examinations, and academic schedules."
          />
        }
      </app-role-dashboard-shell>
    }
  `,
})
export class TeacherDashboardPage {
  readonly eduNavItems = ['Classes & Students', 'Live Classes', 'Timetable', 'Attendance', 'My Attendance', 'Assignments', 'Study Materials', 'Exams & Tests', 'Doubts & Q&A', 'Library', 'My Work', 'Notices', 'Approvals', 'My Responsibilities'];
  readonly activeSection = signal('Classes & Students');

  constructor(readonly authService: AuthService) {}
}
