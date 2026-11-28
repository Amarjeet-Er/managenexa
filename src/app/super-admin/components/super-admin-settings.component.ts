import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-super-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mn-sa-card">
      <div class="mn-sa-card-head">
        <div>
          <h3>Global Platform Settings</h3>
          <p>Configure ManageNexa platform-wide controls and authentication policies.</p>
        </div>
      </div>

      <div class="mn-sa-settings-list">
        @for (item of settings; track item.key) {
          <label class="mn-sa-setting-row">
            <div>
              <strong>{{ item.title }}</strong>
              <span>{{ item.description }}</span>
            </div>
            <input type="checkbox" [(ngModel)]="item.value" [name]="item.key" class="mn-sa-checkbox" />
          </label>
        }
      </div>

      <div class="mn-sa-settings-foot">
        <button type="button" class="mn-sa-save-btn" (click)="saveSettings()">Save Platform Settings</button>
      </div>
    </div>
  `,
})
export class SuperAdminSettingsComponent {
  settings = [
    {
      key: 'allowSignups',
      title: 'Allow Self-Service Organization Signup',
      description: 'Let new Owners register organizations via /signup (requires Super Admin approval).',
      value: true,
    },
    {
      key: 'educationUnified',
      title: 'Unified Education Category Mode',
      description: 'Route School, College, and Coaching Institute through common role dashboards.',
      value: true,
    },
    {
      key: 'strictRoleGuard',
      title: 'Strict Role & Organization Guard',
      description: 'Redirect cross-role dashboard access attempts to /unauthorized.',
      value: true,
    },
    {
      key: 'maintenanceMode',
      title: 'Maintenance Banner',
      description: 'Display scheduled maintenance notice across workspaces.',
      value: false,
    },
  ];

  constructor(private readonly toast: ToastService) {}

  saveSettings(): void {
    this.toast.success('Platform settings updated.', 'Settings Saved');
  }
}
