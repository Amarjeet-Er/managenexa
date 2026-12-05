import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { OrganizationRecord, OrganizationStatus, OrganizationType } from '../../auth/models/auth.model';
import { PlatformDataService } from '../../auth/services/platform-data.service';

@Component({
  selector: 'app-super-admin-organizations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="mn-sa-workspace">
      <!-- 5 Organization Status KPIs -->
      <div class="mn-sa-kpi-5">
        <div class="mn-sa-kpi">
          <span>Total Organizations</span>
          <strong>{{ totalCount }}</strong>
        </div>
        <div class="mn-sa-kpi">
          <span>Pending</span>
          <strong class="is-orange">{{ pendingCount }}</strong>
        </div>
        <div class="mn-sa-kpi">
          <span>Approved</span>
          <strong class="is-green">{{ approvedCount }}</strong>
        </div>
        <div class="mn-sa-kpi">
          <span>Rejected</span>
          <strong class="is-red">{{ rejectedCount }}</strong>
        </div>
        <div class="mn-sa-kpi">
          <span>Suspended</span>
          <strong class="is-muted">{{ suspendedCount }}</strong>
        </div>
      </div>

      <div class="mn-sa-card">
        <div class="mn-sa-card-head">
          <div>
            <h3>Organization Registrations &amp; Approvals</h3>
            <p>Approve, reject (with reason), suspend, or activate organizations across ManageZio.</p>
          </div>

          <div class="mn-sa-controls">
            <input
              type="search"
              class="mn-sa-input"
              [(ngModel)]="searchTerm"
              (ngModelChange)="currentPage = 1"
              placeholder="Search org, owner, or email..."
              aria-label="Search organizations"
            />
            <select class="mn-sa-select" [(ngModel)]="categoryFilter" (ngModelChange)="currentPage = 1" aria-label="Filter by category">
              <option value="all">All Categories</option>
              <option value="company">Company</option>
              <option value="business">Business</option>
              <option value="education">Education</option>
              <option value="factory">Factory</option>
              <option value="hospital">Hospital</option>
              <option value="other">Other</option>
            </select>
            <select class="mn-sa-select" [(ngModel)]="statusFilter" (ngModelChange)="currentPage = 1" aria-label="Filter by status">
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        @if (feedbackMessage) {
          <div class="mn-sa-toast" role="status">{{ feedbackMessage }}</div>
        }

        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Org Type</th>
                <th>Institution Type</th>
                <th>Owner</th>
                <th>Registered</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (org of paginatedOrganizations; track org.id) {
                <tr>
                  <td>
                    <div class="mn-sa-org-cell">
                      <strong>{{ org.name }}</strong>
                      <span>{{ org.id }} &bull; {{ org.city }}, {{ org.country }}</span>
                    </div>
                  </td>
                  <td>
                    <span class="mn-sa-cat-badge">{{ org.organizationType | titlecase }}</span>
                  </td>
                  <td>
                    {{ org.institutionType ? (org.institutionType | titlecase) : '—' }}
                  </td>
                  <td>
                    <div class="mn-sa-org-cell">
                      <strong>{{ org.ownerName }}</strong>
                      <span>{{ org.ownerEmail }}</span>
                    </div>
                  </td>
                  <td>{{ org.registrationDate }}</td>
                  <td>
                    <span class="mn-sa-status" [class]="'is-' + org.status.toLowerCase()">
                      {{ org.status }}
                    </span>
                  </td>
                  <td>
                    <div class="mn-sa-action-row">
                      <a [routerLink]="['/super-admin/organizations', org.id]" class="mn-sa-btn-view">
                        View Details
                      </a>

                      @if (org.status === 'Pending' || org.status === 'Rejected') {
                        <button type="button" class="mn-sa-btn-approve" [disabled]="busyOrgId() === org.id" (click)="approve(org)">
                          Approve
                        </button>
                      }
                      @if (org.status === 'Pending') {
                        <button type="button" class="mn-sa-btn-suspend" [disabled]="busyOrgId() === org.id" (click)="openRejectModal(org)">
                          Reject
                        </button>
                      }
                      @if (org.status === 'Approved') {
                        <button type="button" class="mn-sa-btn-suspend" [disabled]="busyOrgId() === org.id" (click)="suspend(org)">
                          Suspend
                        </button>
                      }
                      @if (org.status === 'Suspended') {
                        <button type="button" class="mn-sa-btn-approve" [disabled]="busyOrgId() === org.id" (click)="activate(org)">
                          Activate
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
              @if (filteredOrganizations.length === 0) {
                <tr>
                  <td colspan="7" class="mn-sa-empty">No organizations match your filter criteria.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="mn-sa-pagination">
          <div class="mn-sa-page-info">
            Showing {{ orgPageStart }}&ndash;{{ orgPageEnd }} of {{ filteredOrganizations.length }} organizations
          </div>
          <div class="mn-sa-page-controls">
            <select
              class="mn-sa-select"
              style="height: 34px; padding: 0 10px;"
              [(ngModel)]="pageSize"
              (ngModelChange)="currentPage = 1"
              aria-label="Organizations per page"
            >
              <option [ngValue]="10">10 / page</option>
              <option [ngValue]="25">25 / page</option>
              <option [ngValue]="50">50 / page</option>
            </select>
            <button type="button" class="mn-sa-page-btn" [disabled]="currentPage <= 1" (click)="currentPage = currentPage - 1">
              Prev
            </button>
            @for (p of orgPageNumbers; track p) {
              <button type="button" class="mn-sa-page-btn" [class.is-active]="currentPage === p" (click)="currentPage = p">
                {{ p }}
              </button>
            }
            <button type="button" class="mn-sa-page-btn" [disabled]="currentPage >= orgTotalPages" (click)="currentPage = currentPage + 1">
              Next
            </button>
          </div>
        </div>
      </div>

      <!-- Rejection Reason Dialog -->
      @if (rejectingOrg; as target) {
        <div class="mn-sa-modal-backdrop" role="dialog" aria-modal="true" aria-label="Reject organization">
          <div class="mn-sa-modal">
            <h3>Reject Registration: {{ target.name }}</h3>
            <p>Provide a clear reason so the Owner ({{ target.ownerEmail }}) sees why it was rejected on login.</p>
            <textarea
              [(ngModel)]="rejectionReasonInput"
              rows="3"
              class="mn-sa-textarea"
              placeholder="e.g. Incomplete address or unverified organization details..."
            ></textarea>
            <div class="mn-sa-modal-actions">
              <button type="button" class="mn-sa-btn-view" (click)="rejectingOrg = null">Cancel</button>
              <button type="button" class="mn-sa-btn-suspend" (click)="confirmReject()">Confirm Rejection</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class SuperAdminOrganizationsComponent implements OnInit {
  searchTerm = '';
  categoryFilter: 'all' | OrganizationType = 'all';
  statusFilter: 'all' | OrganizationStatus = 'all';
  rejectingOrg: OrganizationRecord | null = null;
  rejectionReasonInput = '';
  feedbackMessage = '';
  currentPage = 1;
  pageSize = 10;
  readonly isLoading = signal(false);
  readonly busyOrgId = signal<string | null>(null);

  get orgTotalPages(): number {
    return Math.max(1, Math.ceil(this.filteredOrganizations.length / this.pageSize));
  }

  get paginatedOrganizations(): OrganizationRecord[] {
    const page = Math.min(this.currentPage, this.orgTotalPages);
    const start = (page - 1) * this.pageSize;
    return this.filteredOrganizations.slice(start, start + this.pageSize);
  }

  get orgPageNumbers(): number[] {
    return Array.from({ length: this.orgTotalPages }, (_, idx) => idx + 1);
  }

  get orgPageStart(): number {
    return this.filteredOrganizations.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get orgPageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredOrganizations.length);
  }

  constructor(readonly platformData: PlatformDataService) {}

  ngOnInit(): void {
    void this.loadOrganizations();
  }

  async loadOrganizations(): Promise<void> {
    this.isLoading.set(true);
    try {
      await this.platformData.loadOrganizationsFromApi();
    } finally {
      this.isLoading.set(false);
    }
  }

  get allOrgs(): OrganizationRecord[] {
    return this.platformData.organizations();
  }

  get totalCount(): number {
    return this.allOrgs.length;
  }
  get pendingCount(): number {
    return this.allOrgs.filter((o) => o.status === 'Pending').length;
  }
  get approvedCount(): number {
    return this.allOrgs.filter((o) => o.status === 'Approved').length;
  }
  get rejectedCount(): number {
    return this.allOrgs.filter((o) => o.status === 'Rejected').length;
  }
  get suspendedCount(): number {
    return this.allOrgs.filter((o) => o.status === 'Suspended').length;
  }

  get filteredOrganizations(): OrganizationRecord[] {
    const q = this.searchTerm.trim().toLowerCase();
    return this.allOrgs.filter((org) => {
      const matchCat = this.categoryFilter === 'all' || org.organizationType === this.categoryFilter;
      const matchStatus = this.statusFilter === 'all' || org.status === this.statusFilter;
      const matchQuery =
        !q ||
        org.name.toLowerCase().includes(q) ||
        org.ownerName.toLowerCase().includes(q) ||
        org.ownerEmail.toLowerCase().includes(q);
      return matchCat && matchStatus && matchQuery;
    });
  }

  async approve(org: OrganizationRecord): Promise<void> {
    this.busyOrgId.set(org.id);
    try {
      await this.platformData.approveOrganization(org.id);
      this.showFeedback(`Approved "${org.name}". Owner (${org.ownerEmail}) is now Active.`);
    } finally {
      this.busyOrgId.set(null);
    }
  }

  openRejectModal(org: OrganizationRecord): void {
    this.rejectingOrg = org;
    this.rejectionReasonInput = '';
  }

  async confirmReject(): Promise<void> {
    if (!this.rejectingOrg) return;
    const org = this.rejectingOrg;
    this.busyOrgId.set(org.id);
    try {
      await this.platformData.rejectOrganization(org.id, this.rejectionReasonInput);
      this.rejectingOrg = null;
      this.showFeedback(`Rejected "${org.name}".`);
    } finally {
      this.busyOrgId.set(null);
    }
  }

  async suspend(org: OrganizationRecord): Promise<void> {
    this.busyOrgId.set(org.id);
    try {
      await this.platformData.suspendOrganization(org.id);
      this.showFeedback(`Suspended "${org.name}". All organization users are now restricted.`);
    } finally {
      this.busyOrgId.set(null);
    }
  }

  async activate(org: OrganizationRecord): Promise<void> {
    this.busyOrgId.set(org.id);
    try {
      await this.platformData.activateOrganization(org.id);
      this.showFeedback(`Re-activated "${org.name}".`);
    } finally {
      this.busyOrgId.set(null);
    }
  }

  private showFeedback(msg: string): void {
    this.feedbackMessage = msg;
    setTimeout(() => {
      this.feedbackMessage = '';
    }, 3500);
  }
}
