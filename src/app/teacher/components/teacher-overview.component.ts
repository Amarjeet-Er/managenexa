import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-teacher-overview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mn-role-badge-widget">
      <span>{{ roleLabel }} Module &bull; {{ orgName }} ({{ orgType }})</span>
      <strong>Dynamic Workspace Active</strong>
    </div>
  `,
})
export class TeacherOverviewComponent {
  @Input() roleLabel = 'Teacher';
  @Input() orgName = '';
  @Input() orgType = '';
}
