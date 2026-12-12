import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { AuthService } from '../../../auth/services/auth.service';
import { PlatformDataService } from '../../../auth/services/platform-data.service';
import { OWNER_SIDEBAR_LINKS } from '../../owner.routes';

@Component({
  selector: 'app-owner-profile-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser(); as owner) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>Owner &amp; Organization Profile</h3>
                @if (platformData.currentOrgProfile(); as org) {
                  <p>Organization ID: <code>{{ org.id }}</code> &bull; Status: <strong>{{ org.status }}</strong></p>
                }
              </div>
            </div>

            <form class="mn-sa-form" (ngSubmit)="save()">
              <div class="mn-sa-form-grid">
                <div class="mn-sa-field">
                  <label for="op-owner-name">Your Full Name (Owner)</label>
                  <input
                    id="op-owner-name"
                    name="ownerName"
                    type="text"
                    required
                    [(ngModel)]="ownerName"
                    placeholder="Enter your full name"
                    class="mn-sa-input"
                  />
                </div>
                <div class="mn-sa-field">
                  <label for="op-owner-email">Owner Email</label>
                  <input
                    id="op-owner-email"
                    name="ownerEmail"
                    type="email"
                    [ngModel]="owner.email"
                    disabled
                    readonly
                    class="mn-sa-input"
                  />
                </div>
                <div class="mn-sa-field">
                  <label for="op-name">Organization Name</label>
                  <input
                    id="op-name"
                    name="name"
                    type="text"
                    [ngModel]="name"
                    disabled
                    readonly
                    class="mn-sa-input"
                  />
                  <small class="mn-sa-muted-lbl">Organization name is locked after registration and cannot be changed.</small>
                </div>
                <div class="mn-sa-field">
                  <label for="op-org-type">Organization Type</label>
                  <input
                    id="op-org-type"
                    name="organizationType"
                    type="text"
                    [ngModel]="orgTypeDisplay"
                    disabled
                    readonly
                    class="mn-sa-input"
                  />
                </div>
                <div class="mn-sa-field">
                  <label for="op-sub-type">Sub-Organization Type</label>
                  <input
                    id="op-sub-type"
                    name="subType"
                    type="text"
                    [ngModel]="subTypeDisplay"
                    disabled
                    readonly
                    class="mn-sa-input"
                  />
                </div>
                <div class="mn-sa-field">
                  <label for="op-country">Country</label>
                  <input id="op-country" name="country" type="text" [(ngModel)]="country" class="mn-sa-input" />
                </div>
                <div class="mn-sa-field">
                  <label for="op-state">State</label>
                  <input id="op-state" name="state" type="text" [(ngModel)]="state" class="mn-sa-input" />
                </div>
                <div class="mn-sa-field">
                  <label for="op-city">City</label>
                  <input id="op-city" name="city" type="text" [(ngModel)]="city" class="mn-sa-input" />
                </div>
              </div>

              <div class="mn-sa-field">
                <label for="op-addr">Full Address</label>
                <input id="op-addr" name="address" type="text" [(ngModel)]="address" class="mn-sa-input" />
              </div>

              <div class="mn-sa-settings-foot">
                <button type="submit" class="btn-primary mn-sa-save-btn" [disabled]="isSaving() || !ownerName.trim()">
                  {{ isSaving() ? 'Saving...' : 'Save Profile' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class OwnerProfilePage implements OnInit {
  readonly sidebarLinks = OWNER_SIDEBAR_LINKS;
  readonly isSaving = signal(false);

  ownerName = '';
  name = '';
  orgTypeDisplay = '';
  subTypeDisplay = '';
  country = '';
  state = '';
  city = '';
  address = '';
  orgNameDisplay = '';

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  async ngOnInit(): Promise<void> {
    this.ownerName = this.authService.currentUser()?.name ?? '';
    const org = await this.platformData.loadOwnerProfileApi();
    if (org) {
      this.orgNameDisplay = org.name;
      this.name = org.name;
      this.orgTypeDisplay = org.organizationType
        ? org.organizationType.charAt(0).toUpperCase() + org.organizationType.slice(1)
        : '—';
      this.subTypeDisplay =
        org.subType ||
        (org.institutionType
          ? org.institutionType.charAt(0).toUpperCase() + org.institutionType.slice(1)
          : '—');
      this.country = org.country;
      this.state = org.state;
      this.city = org.city;
      this.address = org.address;
      this.cdr.markForCheck();
    }
  }

  async save(): Promise<void> {
    const cleanOwnerName = this.ownerName.trim();
    if (!cleanOwnerName) return;
    this.isSaving.set(true);
    try {
      const ok = await this.platformData.updateOwnerProfileApi({
        ownerName: cleanOwnerName,
        country: this.country,
        state: this.state,
        city: this.city,
        address: this.address,
      });
      if (ok) {
        this.authService.updateCurrentUserName(cleanOwnerName);
      }
    } finally {
      this.isSaving.set(false);
    }
  }
}
