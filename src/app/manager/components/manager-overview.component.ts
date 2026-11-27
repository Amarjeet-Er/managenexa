import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-manager-overview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mn-role-badge-widget">
      <span>{{ roleLabel }} Module &bull; {{ orgName }} ({{ orgType }})</span>
      <strong>Dynamic Workspace Active</strong>
    </div>
  `,
})
export class ManagerOverviewComponent {
  @Input() roleLabel = 'Manager';
  @Input() orgName = '';
  @Input() orgType = '';
}
