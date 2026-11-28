import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';

import { InstitutionType, OrganizationRecord } from '../../auth/models/auth.model';
import { PlatformDataService } from '../../auth/services/platform-data.service';

@Component({
  selector: 'app-super-admin-education',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mn-sa-edu-wrap">
      <div class="mn-sa-kpi-grid">
        <div class="mn-sa-kpi">
          <span>Total Education Orgs</span>
          <strong>{{ educationOrgs.length }}</strong>
          <small class="is-green">Unified education category</small>
        </div>
        <div class="mn-sa-kpi">
          <span>Schools</span>
          <strong>{{ schoolCount }}</strong>
          <small class="is-blue">institutionType: school</small>
        </div>
        <div class="mn-sa-kpi">
          <span>Colleges</span>
          <strong>{{ collegeCount }}</strong>
          <small class="is-blue">institutionType: college</small>
        </div>
        <div class="mn-sa-kpi">
          <span>Coaching Institutes</span>
          <strong>{{ coachingCount }}</strong>
          <small class="is-orange">institutionType: coaching</small>
        </div>
      </div>

      <div class="mn-sa-card">
        <div class="mn-sa-card-head">
          <div>
            <h3>Education Institutions (School &bull; College &bull; Coaching)</h3>
            <p>Live registered Education organizations from PostgreSQL.</p>
          </div>

          <div class="mn-sa-controls">
            <button
              type="button"
              class="mn-sa-filter-pill"
              [class.is-active]="filterType === 'all'"
              (click)="filterType = 'all'"
            >
              All
            </button>
            <button
              type="button"
              class="mn-sa-filter-pill"
              [class.is-active]="filterType === 'school'"
              (click)="filterType = 'school'"
            >
              Schools
            </button>
            <button
              type="button"
              class="mn-sa-filter-pill"
              [class.is-active]="filterType === 'college'"
              (click)="filterType = 'college'"
            >
              Colleges
            </button>
            <button
              type="button"
              class="mn-sa-filter-pill"
              [class.is-active]="filterType === 'coaching'"
              (click)="filterType = 'coaching'"
            >
              Coaching
            </button>
          </div>
        </div>

        @if (filteredInstitutions.length === 0) {
          <p class="mn-sa-empty">No Education institutions registered yet.</p>
        } @else {
          <div class="mn-sa-edu-grid">
            @for (inst of filteredInstitutions; track inst.id) {
              <div class="mn-sa-edu-card">
                <div class="mn-sa-edu-top">
                  <span class="mn-sa-cat-badge">{{ (inst.institutionType || 'school') | titlecase }}</span>
                  <span class="mn-sa-status" [class]="'is-' + inst.status.toLowerCase()">{{ inst.status }}</span>
                </div>
                <h4>{{ inst.name }}</h4>
                <p class="mn-sa-edu-email">{{ inst.ownerEmail }}</p>
                <div class="mn-sa-edu-meta">
                  <span><strong>{{ inst.city }}</strong>, {{ inst.state }}</span>
                  <span>{{ inst.registrationDate }}</span>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class SuperAdminEducationComponent implements OnInit {
  filterType: 'all' | InstitutionType = 'all';

  constructor(private readonly platformData: PlatformDataService) {}

  ngOnInit(): void {
    void this.platformData.loadOrganizationsFromApi();
  }

  get educationOrgs(): OrganizationRecord[] {
    return this.platformData.organizations().filter((o) => o.organizationType === 'education');
  }

  get schoolCount(): number {
    return this.educationOrgs.filter((o) => o.institutionType === 'school').length;
  }

  get collegeCount(): number {
    return this.educationOrgs.filter((o) => o.institutionType === 'college').length;
  }

  get coachingCount(): number {
    return this.educationOrgs.filter((o) => o.institutionType === 'coaching').length;
  }

  get filteredInstitutions(): OrganizationRecord[] {
    if (this.filterType === 'all') {
      return this.educationOrgs;
    }
    return this.educationOrgs.filter((o) => o.institutionType === this.filterType);
  }
}
