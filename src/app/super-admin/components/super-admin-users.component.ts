import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  PlatformDataService,
  SuperAdminPlatformUserItem,
} from '../../auth/services/platform-data.service';

@Component({
  selector: 'app-super-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mn-sa-card">
      <div class="mn-sa-card-head" style="align-items: flex-start; gap: 14px; flex-wrap: wrap;">
        <div>
          <h3>All Platform Users ({{ filteredUsers().length }} / {{ allUsers().length }})</h3>
          <p>Complete directory of every user across all organizations (Owners, Admins, Teachers, Students, Parents, Staff &amp; more).</p>
        </div>

        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button type="button" class="mn-sa-btn-view" (click)="resetFilters()">Reset Filters</button>
          <button type="button" class="mn-sa-save-btn" (click)="exportCsv()">Export CSV</button>
        </div>
      </div>

      <!-- Summary Strip -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 16px;">
        <div style="padding: 10px 14px; border-radius: 10px; background: var(--mn-bg-subtle); border: var(--mn-border);">
          <div style="font-size: 11px; color: var(--mn-text-muted); font-weight: 600;">Total Platform Users</div>
          <strong style="font-size: 20px; color: var(--mn-text-heading);">{{ allUsers().length }}</strong>
        </div>
        <div style="padding: 10px 14px; border-radius: 10px; background: var(--mn-bg-subtle); border: var(--mn-border);">
          <div style="font-size: 11px; color: var(--mn-text-muted); font-weight: 600;">Active Users</div>
          <strong style="font-size: 20px; color: #16a34a;">{{ activeCount() }}</strong>
        </div>
        <div style="padding: 10px 14px; border-radius: 10px; background: var(--mn-bg-subtle); border: var(--mn-border);">
          <div style="font-size: 11px; color: var(--mn-text-muted); font-weight: 600;">Pending / Suspended</div>
          <strong style="font-size: 20px; color: #d97706;">{{ pendingOrSuspendedCount() }}</strong>
        </div>
        <div style="padding: 10px 14px; border-radius: 10px; background: var(--mn-bg-subtle); border: var(--mn-border);">
          <div style="font-size: 11px; color: var(--mn-text-muted); font-weight: 600;">Organizations</div>
          <strong style="font-size: 20px; color: var(--mn-blue);">{{ facets().organizations.length }}</strong>
        </div>
      </div>

      <!-- A-to-Z Filter Bar -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 10px; margin-bottom: 16px;">
        <input
          type="search"
          class="mn-sa-input"
          [ngModel]="searchTerm()"
          (ngModelChange)="searchTerm.set($event); currentPage.set(1)"
          placeholder="Search name, email, mobile, org..."
          aria-label="Search platform users"
        />

        <select class="mn-sa-select" [ngModel]="roleFilter()" (ngModelChange)="roleFilter.set($event); currentPage.set(1)" aria-label="Filter by role">
          <option value="ALL">All Roles</option>
          @for (r of facets().roles; track r) {
            <option [value]="r">{{ r }}</option>
          }
        </select>

        <select class="mn-sa-select" [ngModel]="industryFilter()" (ngModelChange)="industryFilter.set($event); currentPage.set(1)" aria-label="Filter by industry">
          <option value="ALL">All Industries</option>
          @for (ind of facets().industries; track ind) {
            <option [value]="ind">{{ ind }}</option>
          }
        </select>

        <select class="mn-sa-select" [ngModel]="orgFilter()" (ngModelChange)="orgFilter.set($event); currentPage.set(1)" aria-label="Filter by organization">
          <option value="ALL">All Organizations</option>
          @for (org of facets().organizations; track org.id) {
            <option [value]="org.id">{{ org.name }}</option>
          }
        </select>

        <select class="mn-sa-select" [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event); currentPage.set(1)" aria-label="Filter by account status">
          <option value="ALL">All Account Statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
          <option value="SUSPENDED">SUSPENDED</option>
          <option value="REJECTED">REJECTED</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>

        <select class="mn-sa-select" [ngModel]="orgStatusFilter()" (ngModelChange)="orgStatusFilter.set($event); currentPage.set(1)" aria-label="Filter by organization status">
          <option value="ALL">All Org Statuses</option>
          <option value="APPROVED">APPROVED</option>
          <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
          <option value="SUSPENDED">SUSPENDED</option>
          <option value="REJECTED">REJECTED</option>
        </select>

        <select class="mn-sa-select" [ngModel]="sortBy()" (ngModelChange)="sortBy.set($event); currentPage.set(1)" aria-label="Sort users">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="nameAsc">Name (A &rarr; Z)</option>
          <option value="nameDesc">Name (Z &rarr; A)</option>
        </select>
      </div>

      <div class="mn-sa-table-wrap">
        @if (isLoading()) {
          <div style="display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-radius: 10px; background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; font-size: 13px; font-weight: 600; margin-bottom: 12px;">
            <span>Loading platform users...</span>
          </div>
        }
        <table class="mn-sa-table">
          <thead>
            <tr>
              <th>#</th>
              <th>User</th>
              <th>Role(s)</th>
              <th>Organization &amp; Industry</th>
              <th>Branch / Dept</th>
              <th>Org Status</th>
              <th>Account Status</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            @for (u of paginatedUsers(); track u.id; let i = $index) {
              <tr>
                <td><strong>{{ (currentPage() - 1) * pageSize() + i + 1 }}</strong></td>
                <td>
                  <div class="mn-sa-org-cell">
                    <strong>{{ u.fullName }}</strong>
                    <span>{{ u.email }}{{ u.mobile ? ' • ' + u.mobile : '' }}</span>
                  </div>
                </td>
                <td>
                  <div style="display: flex; gap: 4px; flex-wrap: wrap;">
                    @for (role of u.roles; track role) {
                      <span class="mn-sa-cat-badge">{{ role }}</span>
                    }
                  </div>
                </td>
                <td>
                  <div class="mn-sa-org-cell">
                    <strong>{{ u.organizationName }}</strong>
                    <span>
                      {{ u.industry || 'PLATFORM' }}
                      {{ u.institutionType ? ' • ' + u.institutionType : u.subType ? ' • ' + u.subType : '' }}
                      {{ u.orgCode ? ' (' + u.orgCode + ')' : '' }}
                    </span>
                  </div>
                </td>
                <td>
                  <div class="mn-sa-org-cell">
                    <strong>{{ u.branchName || '-' }}</strong>
                    <span>{{ u.departmentName || (u.city ? u.city + (u.state ? ', ' + u.state : '') : '-') }}</span>
                  </div>
                </td>
                <td>
                  <span
                    class="mn-sa-status"
                    [class.is-active]="u.organizationStatus === 'APPROVED'"
                    [class.is-pending]="u.organizationStatus === 'PENDING_APPROVAL'"
                  >
                    {{ u.organizationStatus || 'N/A' }}
                  </span>
                </td>
                <td>
                  <span
                    class="mn-sa-status"
                    [class.is-active]="u.status === 'ACTIVE'"
                    [class.is-pending]="u.status === 'PENDING_APPROVAL'"
                  >
                    {{ u.status }}
                  </span>
                </td>
                <td>{{ u.createdAt | date: 'mediumDate' }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="8" class="mn-sa-empty">No platform users match the selected filters.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="mn-sa-pagination">
        <div class="mn-sa-page-info">
          Showing {{ pageStart() }}&ndash;{{ pageEnd() }} of {{ filteredUsers().length }} users
        </div>
        <div class="mn-sa-page-controls">
          <select
            class="mn-sa-select"
            style="height: 34px; padding: 0 10px;"
            [ngModel]="pageSize()"
            (ngModelChange)="pageSize.set(+$event); currentPage.set(1)"
            aria-label="Rows per page"
          >
            <option [ngValue]="10">10 / page</option>
            <option [ngValue]="25">25 / page</option>
            <option [ngValue]="50">50 / page</option>
          </select>
          <button type="button" class="mn-sa-page-btn" [disabled]="currentPage() <= 1" (click)="currentPage.set(currentPage() - 1)">
            Prev
          </button>
          @for (p of pageNumbers(); track p) {
            <button type="button" class="mn-sa-page-btn" [class.is-active]="currentPage() === p" (click)="currentPage.set(p)">
              {{ p }}
            </button>
          }
          <button type="button" class="mn-sa-page-btn" [disabled]="currentPage() >= totalPages()" (click)="currentPage.set(currentPage() + 1)">
            Next
          </button>
        </div>
      </div>
    </div>
  `,
})
export class SuperAdminUsersComponent implements OnInit {
  readonly searchTerm = signal('');
  readonly isLoading = signal(false);
  readonly roleFilter = signal('ALL');
  readonly industryFilter = signal('ALL');
  readonly orgFilter = signal('ALL');
  readonly statusFilter = signal('ALL');
  readonly orgStatusFilter = signal('ALL');
  readonly sortBy = signal<'newest' | 'oldest' | 'nameAsc' | 'nameDesc'>('newest');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly allUsers = this.platformData.platformUsers;
  readonly facets = this.platformData.platformUsersFacets;

  readonly activeCount = computed(
    () => this.allUsers().filter((u) => u.status === 'ACTIVE').length,
  );

  readonly pendingOrSuspendedCount = computed(
    () =>
      this.allUsers().filter(
        (u) => u.status === 'PENDING_APPROVAL' || u.status === 'SUSPENDED',
      ).length,
  );

  readonly filteredUsers = computed<SuperAdminPlatformUserItem[]>(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const role = this.roleFilter();
    const industry = this.industryFilter();
    const orgId = this.orgFilter();
    const status = this.statusFilter();
    const orgStatus = this.orgStatusFilter();
    const sort = this.sortBy();

    const list = this.allUsers().filter((u) => {
      if (role !== 'ALL' && !u.roles.includes(role)) return false;
      if (industry !== 'ALL' && u.industry !== industry) return false;
      if (orgId !== 'ALL' && u.organizationId !== orgId) return false;
      if (status !== 'ALL' && u.status !== status) return false;
      if (orgStatus !== 'ALL' && u.organizationStatus !== orgStatus) return false;
      if (q) {
        const hay = [
          u.fullName,
          u.email,
          u.mobile ?? '',
          u.organizationName,
          u.orgCode ?? '',
          u.branchName ?? '',
          u.departmentName ?? '',
          u.roles.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'nameAsc') return a.fullName.localeCompare(b.fullName);
      if (sort === 'nameDesc') return b.fullName.localeCompare(a.fullName);
      const tA = new Date(a.createdAt).getTime();
      const tB = new Date(b.createdAt).getTime();
      return sort === 'oldest' ? tA - tB : tB - tA;
    });
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredUsers().length / this.pageSize())),
  );

  readonly paginatedUsers = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize();
    return this.filteredUsers().slice(start, start + this.pageSize());
  });

  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1),
  );

  readonly pageStart = computed(() =>
    this.filteredUsers().length === 0 ? 0 : (this.currentPage() - 1) * this.pageSize() + 1,
  );

  readonly pageEnd = computed(() =>
    Math.min(this.currentPage() * this.pageSize(), this.filteredUsers().length),
  );

  constructor(private readonly platformData: PlatformDataService) {}

  ngOnInit(): void {
    void this.loadUsers();
  }

  async loadUsers(): Promise<void> {
    this.isLoading.set(true);
    try {
      await this.platformData.loadAllPlatformUsersFromApi();
    } finally {
      this.isLoading.set(false);
    }
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.roleFilter.set('ALL');
    this.industryFilter.set('ALL');
    this.orgFilter.set('ALL');
    this.statusFilter.set('ALL');
    this.orgStatusFilter.set('ALL');
    this.sortBy.set('newest');
    this.currentPage.set(1);
  }

  exportCsv(): void {
    const rows = this.filteredUsers();
    if (rows.length === 0) return;
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = [
      'Full Name',
      'Email',
      'Mobile',
      'Roles',
      'Organization',
      'Org Code',
      'Industry',
      'Sub Type',
      'Branch',
      'Department',
      'Org Status',
      'Account Status',
      'Joined At',
    ];
    const csvLines = [
      header.map(esc).join(','),
      ...rows.map((u) =>
        [
          u.fullName,
          u.email,
          u.mobile ?? '',
          u.roles.join(' | '),
          u.organizationName,
          u.orgCode ?? '',
          u.industry ?? 'PLATFORM',
          u.institutionType ?? u.subType ?? '',
          u.branchName ?? '',
          u.departmentName ?? '',
          u.organizationStatus ?? '',
          u.status,
          u.createdAt,
        ]
          .map(esc)
          .join(','),
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `managenexa-platform-users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
