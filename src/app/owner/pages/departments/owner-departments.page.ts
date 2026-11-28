import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { PlatformDataService } from '../../../auth/services/platform-data.service';
import { ToastService } from '../../../shared/services/toast.service';
import { OWNER_SIDEBAR_LINKS } from '../../owner.routes';

@Component({
  selector: 'app-owner-departments-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser(); as owner) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <!-- Full-Width Departments List -->
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Departments / Wings ({{ platformData.orgDepartments().length }})</h3>
                <p>Operational units configured for {{ owner.organizationName }}.</p>
              </div>
              <div class="mn-sa-controls">
                <button type="button" class="mn-sa-btn-view" (click)="refreshAll()">Sync</button>
                <button type="button" class="mn-sa-save-btn" (click)="openCreateModal()">
                  + Add Department
                </button>
              </div>
            </div>

            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Department Name</th>
                    <th>Assigned Branch</th>
                    <th>Description</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  @for (d of platformData.orgDepartments(); track d.id) {
                    <tr>
                      <td><strong>{{ d.name }}</strong></td>
                      <td><span class="mn-sa-cat-badge">{{ d.branch?.name || 'Organization-wide' }}</span></td>
                      <td>{{ d.description || '—' }}</td>
                      <td>
                        <button type="button" class="mn-sa-btn-suspend" (click)="deleteDept(d.id)">Delete</button>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="4" class="mn-sa-empty">No departments created yet. Click "+ Add Department" to create one.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Modal: Add Department -->
          @if (modalOpen()) {
            <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" (click)="modalOpen.set(false)">
              <div class="mn-sa-modal" style="max-width: 500px;" (click)="$event.stopPropagation()">
                <div>
                  <h3>Add New Department</h3>
                  <p>Create an operational department for {{ owner.organizationName }}.</p>
                </div>
                <form class="mn-sa-form" (ngSubmit)="addDept()">
                  <div class="mn-sa-field">
                    <label for="dp-name">Department Name</label>
                    <input id="dp-name" type="text" class="mn-sa-input" name="newDept" [(ngModel)]="newDept" placeholder="e.g. Science, HR, Operations" />
                  </div>
                  <div class="mn-sa-field">
                    <label for="dp-branch">Branch (Optional)</label>
                    <select id="dp-branch" name="newDeptBranchId" [(ngModel)]="newDeptBranchId" class="mn-sa-select">
                      <option value="">Organization-wide</option>
                      @for (b of platformData.orgBranches(); track b.id) {
                        <option [value]="b.id">{{ b.name }}</option>
                      }
                    </select>
                  </div>
                  <div class="mn-sa-field">
                    <label for="dp-desc">Description (Optional)</label>
                    <input id="dp-desc" type="text" class="mn-sa-input" name="newDeptDesc" [(ngModel)]="newDeptDesc" placeholder="Short description of this department" />
                  </div>
                  <div class="mn-sa-modal-actions">
                    <button type="button" class="mn-sa-btn-view" (click)="modalOpen.set(false)">Cancel</button>
                    <button type="submit" class="mn-sa-save-btn" [disabled]="isAddingDept()">
                      {{ isAddingDept() ? 'Adding...' : 'Add Department' }}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          }
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class OwnerDepartmentsPage implements OnInit {
  readonly sidebarLinks = OWNER_SIDEBAR_LINKS;
  readonly modalOpen = signal(false);
  readonly isAddingDept = signal(false);

  newDept = '';
  newDeptBranchId = '';
  newDeptDesc = '';

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
    private readonly toast: ToastService,
  ) {}

  ngOnInit(): void {
    void this.refreshAll();
  }

  async refreshAll(): Promise<void> {
    await Promise.all([
      this.platformData.loadDepartmentsApi(),
      this.platformData.loadBranchesApi(),
    ]);
  }

  openCreateModal(): void {
    this.newDept = '';
    this.newDeptBranchId = '';
    this.newDeptDesc = '';
    this.modalOpen.set(true);
  }

  async addDept(): Promise<void> {
    const name = this.newDept.trim();
    if (name.length < 2) {
      this.toast.error('Please enter a department name (at least 2 characters).');
      return;
    }
    this.isAddingDept.set(true);
    try {
      const ok = await this.platformData.createDepartmentApi({
        name,
        ...(this.newDeptBranchId ? { branchId: this.newDeptBranchId } : {}),
        ...(this.newDeptDesc.trim() ? { description: this.newDeptDesc.trim() } : {}),
      });
      if (ok) {
        this.newDept = '';
        this.newDeptBranchId = '';
        this.newDeptDesc = '';
        this.modalOpen.set(false);
      }
    } finally {
      this.isAddingDept.set(false);
    }
  }

  deleteDept(id: string): void {
    void this.platformData.deleteDepartmentApi(id);
  }
}
