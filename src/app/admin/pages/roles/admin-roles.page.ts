import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { OrgRoleItem, PlatformDataService } from '../../../auth/services/platform-data.service';
import { ToastService } from '../../../shared/services/toast.service';
import { ADMIN_SIDEBAR_LINKS } from '../../admin.routes';

@Component({
  selector: 'app-admin-roles-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser(); as admin) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <!-- Full-Width Roles List -->
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Available Roles ({{ platformData.orgRoles().length }})</h3>
                <p>System industry roles and custom organization roles.</p>
              </div>
              <button type="button" class="mn-sa-save-btn" (click)="createModalOpen.set(true)">
                + Create Custom Role
              </button>
            </div>

            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Role Name</th>
                    <th>Key</th>
                    <th>Type</th>
                    <th>Permissions</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  @for (role of platformData.orgRoles(); track role.id) {
                    <tr>
                      <td><strong>{{ role.name }}</strong></td>
                      <td><code>{{ role.key }}</code></td>
                      <td>
                        <span class="mn-sa-cat-badge">{{ role.isSystem ? 'System Industry' : 'Custom Org' }}</span>
                      </td>
                      <td>{{ role.permissions.length }} permissions</td>
                      <td>
                        @if (!role.isSystem) {
                          <button type="button" class="mn-sa-btn-view" (click)="openPermissionsModal(role)">
                            Permissions
                          </button>
                        } @else {
                          <span class="mn-sa-muted-lbl">Managed</span>
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5" class="mn-sa-empty">No roles loaded yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Modal: Create Custom Role -->
          @if (createModalOpen()) {
            <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true">
              <div class="mn-sa-modal" style="max-width: 520px;">
                <h3>Create Custom Role</h3>
                <p>Scoped strictly to {{ admin.organizationName }}.</p>
                <form class="mn-sa-form" (ngSubmit)="createRole()">
                  <div class="mn-sa-field">
                    <label for="ar-key">Role Key (UPPERCASE)</label>
                    <input id="ar-key" name="roleKey" type="text" [(ngModel)]="roleKey" class="mn-sa-input" placeholder="Enter role key" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="ar-name">Display Name</label>
                    <input id="ar-name" name="roleName" type="text" [(ngModel)]="roleName" class="mn-sa-input" placeholder="Enter role name" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="ar-desc">Description (Optional)</label>
                    <input id="ar-desc" name="roleDesc" type="text" [(ngModel)]="roleDesc" class="mn-sa-input" placeholder="Enter description" />
                  </div>
                  <div class="mn-sa-modal-actions" style="margin-top: 16px;">
                    <button type="button" class="mn-sa-btn-view" (click)="createModalOpen.set(false)">Cancel</button>
                    <button type="submit" class="mn-sa-save-btn" [disabled]="isCreating()">
                      {{ isCreating() ? 'Creating...' : 'Create Role' }}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          }

          <!-- Modal: Assign Role Permissions -->
          @if (editingRole(); as targetRole) {
            <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true">
              <div class="mn-sa-modal">
                <h3>Permissions: {{ targetRole.name }}</h3>
                <p>Select permissions for custom role <code>{{ targetRole.key }}</code>.</p>
                <div class="mn-sa-settings-list" style="max-height: 260px; overflow-y: auto; margin: 12px 0;">
                  @for (perm of platformData.permissions(); track perm.id) {
                    <label class="mn-sa-setting-row">
                      <div>
                        <strong>{{ perm.key }}</strong>
                        <span>{{ perm.module }}</span>
                      </div>
                      <input
                        type="checkbox"
                        class="mn-sa-checkbox"
                        [checked]="selectedPermissions().has(perm.key)"
                        (change)="togglePerm(perm.key)"
                      />
                    </label>
                  }
                </div>
                <div class="mn-sa-modal-actions">
                  <button type="button" class="mn-sa-btn-view" (click)="editingRole.set(null)">Cancel</button>
                  <button type="button" class="mn-sa-btn-approve" (click)="saveRolePermissions()">Save Permissions</button>
                </div>
              </div>
            </div>
          }
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class AdminRolesPage implements OnInit {
  readonly sidebarLinks = ADMIN_SIDEBAR_LINKS;
  readonly createModalOpen = signal(false);
  readonly isCreating = signal(false);
  readonly editingRole = signal<OrgRoleItem | null>(null);
  readonly selectedPermissions = signal<Set<string>>(new Set());

  roleKey = '';
  roleName = '';
  roleDesc = '';

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
    private readonly toast: ToastService,
  ) {}

  ngOnInit(): void {
    void this.platformData.loadOrgRolesApi();
    void this.platformData.loadPermissionsFromApi();
  }

  async createRole(): Promise<void> {
    const key = this.roleKey.trim().toUpperCase().replace(/\s+/g, '_');
    const name = this.roleName.trim();
    if (!key || !name) {
      this.toast.error('Role Key and Display Name are required.');
      return;
    }

    this.isCreating.set(true);
    try {
      const ok = await this.platformData.createOrgRoleApi({
        key,
        name,
        ...(this.roleDesc.trim() ? { description: this.roleDesc.trim() } : {}),
      });
      if (ok) {
        this.roleKey = '';
        this.roleName = '';
        this.roleDesc = '';
        this.createModalOpen.set(false);
      }
    } finally {
      this.isCreating.set(false);
    }
  }

  openPermissionsModal(role: OrgRoleItem): void {
    this.editingRole.set(role);
    this.selectedPermissions.set(new Set(role.permissions));
  }

  togglePerm(key: string): void {
    const next = new Set(this.selectedPermissions());
    if (next.has(key)) next.delete(key);
    else next.add(key);
    this.selectedPermissions.set(next);
  }

  async saveRolePermissions(): Promise<void> {
    const role = this.editingRole();
    if (!role) return;
    const keys = Array.from(this.selectedPermissions());
    if (keys.length === 0) {
      this.toast.error('Select at least one permission.');
      return;
    }
    const ok = await this.platformData.assignRolePermissionsApi(role.id, keys);
    if (ok) {
      this.editingRole.set(null);
    }
  }
}
