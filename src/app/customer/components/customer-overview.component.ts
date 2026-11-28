import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-customer-overview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mn-role-badge-widget">
      <span>{{ roleLabel }} Module &bull; {{ orgName }} ({{ orgType }})</span>
      <strong>Dynamic Workspace Active</strong>
    </div>
  `,
})
export class CustomerOverviewComponent {
  @Input() roleLabel = 'Customer';
  @Input() orgName = '';
  @Input() orgType = '';
}
