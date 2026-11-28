import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';

import { PlatformDataService } from '../../auth/services/platform-data.service';

@Component({
  selector: 'app-super-admin-modules',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mn-sa-card">
      <div class="mn-sa-card-head">
        <div>
          <h3>Platform Permissions &amp; Module Controls</h3>
          <p>Live RBAC permissions stored in PostgreSQL across ManageNexa modules.</p>
        </div>
        <span class="mn-sa-cat-badge">{{ permissions.length }} Permissions</span>
      </div>

      @if (permissions.length === 0) {
        <p class="mn-sa-empty">No permissions loaded from database.</p>
      } @else {
        <div class="mn-sa-modules-grid">
          @for (perm of permissions; track perm.id) {
            <div class="mn-sa-module-card">
              <div>
                <strong>{{ perm.key }}</strong>
                <span>{{ perm.module | titlecase }} &bull; {{ perm.description || 'System permission' }}</span>
              </div>
              <span class="mn-sa-status is-active">Active</span>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class SuperAdminModulesComponent implements OnInit {
  constructor(private readonly platformData: PlatformDataService) {}

  ngOnInit(): void {
    void this.platformData.loadPermissionsFromApi();
  }

  get permissions() {
    return this.platformData.permissions();
  }
}
