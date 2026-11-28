import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PlatformDataService, SuperAdminOwnerItem } from '../../auth/services/platform-data.service';

@Component({
  selector: 'app-super-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mn-sa-card">
      <div class="mn-sa-card-head">
        <div>
          <h3>Registered Organization Owners</h3>
          <p>Live list of registered organization owners from PostgreSQL.</p>
        </div>

        <div class="mn-sa-controls">
          <input
            type="search"
            class="mn-sa-input"
            [(ngModel)]="searchTerm"
            placeholder="Search owner, org, or email..."
            aria-label="Search platform users"
          />
          <select class="mn-sa-select" [(ngModel)]="statusFilter" aria-label="Filter by status">
            <option value="all">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      <div class="mn-sa-table-wrap">
        <table class="mn-sa-table">
          <thead>
            <tr>
              <th>Owner</th>
              <th>Organization</th>
              <th>Industry</th>
              <th>Org Status</th>
              <th>Account Status</th>
            </tr>
          </thead>
          <tbody>
            @for (u of filteredOwners; track u.id) {
              <tr>
                <td>
                  <div class="mn-sa-org-cell">
                    <strong>{{ u.fullName }}</strong>
                    <span>{{ u.email }}</span>
                  </div>
                </td>
                <td>
                  <strong>{{ u.organizationName }}</strong>
                </td>
                <td>
                  <span class="mn-sa-cat-badge">
                    {{ u.industry }}{{ u.institutionType ? ' • ' + u.institutionType : '' }}
                  </span>
                </td>
                <td>{{ u.organizationStatus }}</td>
                <td>{{ u.status }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="mn-sa-empty">No registered organization owners found yet.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class SuperAdminUsersComponent implements OnInit {
  searchTerm = '';
  statusFilter = 'all';

  constructor(private readonly platformData: PlatformDataService) {}

  ngOnInit(): void {
    void this.platformData.loadOwnersFromApi();
  }

  get filteredOwners(): SuperAdminOwnerItem[] {
    const q = this.searchTerm.trim().toLowerCase();
    return this.platformData.owners().filter((u) => {
      const matchStatus = this.statusFilter === 'all' || u.status === this.statusFilter;
      const matchQ =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.organizationName.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }
}
