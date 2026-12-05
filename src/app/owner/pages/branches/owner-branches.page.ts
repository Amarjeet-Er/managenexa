import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { PlatformDataService } from '../../../auth/services/platform-data.service';
import { OWNER_SIDEBAR_LINKS } from '../../owner.routes';

@Component({
  selector: 'app-owner-branches-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser(); as owner) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <!-- Full-Width Branches List -->
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Branches / Campuses History ({{ platformData.orgBranches().length }})</h3>
                <p>All branches created &amp; managed by Admin for {{ owner.organizationName }}.</p>
              </div>
              <button type="button" class="mn-sa-btn-view" (click)="platformData.loadBranchesApi()">Sync</button>
            </div>

            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead>
                  <tr>
                    <th>Branch Name</th>
                    <th>Code</th>
                    <th>Address</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  @for (b of platformData.orgBranches(); track b.id) {
                    <tr>
                      <td><strong>{{ b.name }}</strong></td>
                      <td><span class="mn-sa-cat-badge">{{ b.code || 'Branch' }}</span></td>
                      <td>{{ b.address || 'N/A' }}</td>
                      <td>
                        <button type="button" class="mn-sa-btn-suspend" (click)="deleteBranch(b.id)">Delete</button>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="4" class="mn-sa-empty">No branches created by Admin yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class OwnerBranchesPage implements OnInit {
  readonly sidebarLinks = OWNER_SIDEBAR_LINKS;
  readonly modalOpen = signal(false);
  readonly isAddingBranch = signal(false);

  newBranch = '';
  newBranchCode = '';

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
  ) {}

  ngOnInit(): void {
    void this.refreshAll();
  }

  async refreshAll(): Promise<void> {
    await this.platformData.loadBranchesApi();
  }

  async addBranch(): Promise<void> {
    if (!this.newBranch.trim()) return;
    this.isAddingBranch.set(true);
    try {
      const ok = await this.platformData.createBranchApi({
        name: this.newBranch.trim(),
        ...(this.newBranchCode.trim() ? { code: this.newBranchCode.trim() } : {}),
      });
      if (ok) {
        this.newBranch = '';
        this.newBranchCode = '';
        this.modalOpen.set(false);
      }
    } finally {
      this.isAddingBranch.set(false);
    }
  }

  deleteBranch(id: string): void {
    void this.platformData.deleteBranchApi(id);
  }
}
