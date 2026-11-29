import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, effect, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../auth/services/auth.service';
import { API_ENDPOINTS } from '../../core/api-endpoints';
import { ToastService } from '../services/toast.service';

const FIVE_MINUTES_MS = 5 * 60 * 1000;
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
const ONE_HOUR_MS = 60 * 60 * 1000;

interface OrgCurrentResponse {
  id: string;
  name: string;
  status: string;
  profileCompleted?: boolean;
  profileBlocked?: boolean;
  profileEscalationCount?: number;
  autoSuspendedIncompleteProfile?: boolean;
  reactivationRequestedAt?: string | null;
  reactivationContactPhone?: string | null;
  reactivationNote?: string | null;
  maskedEmail?: string;
  serverNow?: string;
  popupAt?: string | null;
  suspendAt?: string | null;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  phone?: string;
  postalCode?: string;
  registrationNumber?: string;
  website?: string;
}

@Component({
  selector: 'app-org-profile-completion-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styles: [
    `
      .mn-oc-backdrop {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        z-index: 99999;
        background: rgba(15, 23, 42, 0.88);
        backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        overflow-y: auto;
      }
      .mn-oc-card {
        background: #ffffff;
        border-radius: 18px;
        max-width: 660px;
        width: 100%;
        overflow: hidden;
        box-shadow: 0 25px 60px -12px rgba(2, 6, 23, 0.55);
        border: 1px solid #e2e8f0;
      }
      .mn-oc-head {
        background: linear-gradient(135deg, #0f1b4c 0%, #1d4ed8 60%, #2563eb 100%);
        color: #ffffff;
        padding: 22px 28px;
      }
      .mn-oc-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
        color: #fef08a;
        margin-bottom: 10px;
      }
      .mn-oc-head h2 {
        margin: 0;
        font-size: 21px;
        font-weight: 700;
        color: #ffffff;
      }
      .mn-oc-head p {
        margin: 6px 0 0;
        font-size: 13px;
        line-height: 1.5;
        color: #dbeafe;
      }
      .mn-oc-body {
        padding: 24px 28px 28px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .mn-oc-grid-2 {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }
      .mn-oc-grid-3 {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      .mn-oc-field label {
        display: block;
        font-size: 12px;
        font-weight: 600;
        color: #334155;
        margin-bottom: 6px;
      }
      .mn-oc-field label span {
        color: #dc2626;
      }
      .mn-oc-input {
        width: 100%;
        box-sizing: border-box;
        height: 40px;
        padding: 8px 12px;
        border-radius: 10px;
        border: 1px solid #cbd5e1;
        background: #f8fafc;
        color: #0f172a;
        font-size: 14px;
        outline: none;
        transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
      }
      .mn-oc-input:focus {
        background: #ffffff;
        border-color: #2563eb;
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16);
      }
      .mn-oc-error {
        padding: 10px 14px;
        border-radius: 10px;
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
        font-size: 13px;
        font-weight: 500;
      }
      .mn-oc-submit {
        width: 100%;
        height: 44px;
        border: none;
        border-radius: 10px;
        background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%);
        color: #ffffff;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        margin-top: 4px;
        box-shadow: 0 8px 20px -6px rgba(37, 99, 235, 0.5);
        transition: transform 0.1s ease, opacity 0.15s ease;
      }
      .mn-oc-submit:hover:not(:disabled) {
        transform: translateY(-1px);
      }
      .mn-oc-submit:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      @media (max-width: 600px) {
        .mn-oc-grid-2,
        .mn-oc-grid-3 {
          grid-template-columns: 1fr;
        }
        .mn-oc-head,
        .mn-oc-body {
          padding: 18px;
        }
      }
    `,
  ],
  template: `
    @if (isAutoSuspendedLocked()) {
      <div class="mn-oc-backdrop" role="dialog" aria-modal="true" aria-labelledby="org-reactivate-title">
        <div class="mn-oc-card" (click)="$event.stopPropagation()">
          <div class="mn-oc-head" style="background: linear-gradient(135deg, #7f1d1d 0%, #b91c1c 65%, #dc2626 100%);">
            <span class="mn-oc-badge" style="background: rgba(255,255,255,0.18); color: #fef2f2;">
              Account Locked &bull; Incomplete Profile
            </span>
            <h2 id="org-reactivate-title">Request Super Admin Reactivation</h2>
            <p style="color: #fee2e2;">
              <strong>{{ orgName() }}</strong> has been suspended because full organization details were not completed in time. You remain signed in, but all workspace actions are locked until Super Admin approves your reactivation request.
            </p>
          </div>

          <div class="mn-oc-body">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 12px 14px; border-radius: 10px; background: #f8fafc; border: 1px solid #e2e8f0; font-size: 13px;">
              <div>
                <div style="font-size: 11px; color: #64748b; font-weight: 600;">Organization</div>
                <strong style="color: #0f172a;">{{ orgName() }}</strong>
              </div>
              <div>
                <div style="font-size: 11px; color: #64748b; font-weight: 600;">Registered Email (Hidden)</div>
                <strong style="color: #0f172a; font-family: monospace;">{{ maskedEmail() }}</strong>
              </div>
            </div>

            @if (reactivationSentAt()) {
              <div style="padding: 14px; border-radius: 10px; background: #eff6ff; border: 1px solid #bfdbfe; color: #1e3a8a; font-size: 13px; line-height: 1.5;">
                <strong>Request Sent to Super Admin!</strong><br />
                Contact Number: <strong>{{ contactPhone }}</strong> &bull; Email: <strong>{{ maskedEmail() }}</strong><br />
                Super Admin has been notified. Click "Check Activation Status" after approval.
              </div>

              <div style="display: flex; gap: 10px;">
                <button type="button" class="mn-oc-submit" style="flex: 1;" (click)="refreshStatus()">
                  Check Activation Status
                </button>
                <button
                  type="button"
                  (click)="logoutNow()"
                  style="height: 44px; padding: 0 18px; border-radius: 10px; border: 1px solid #cbd5e1; background: #ffffff; color: #334155; font-weight: 600; cursor: pointer;"
                >
                  Sign Out
                </button>
              </div>
            } @else {
              <form (ngSubmit)="submitReactivationRequest()" style="display: flex; flex-direction: column; gap: 12px;" novalidate>
                <div class="mn-oc-field">
                  <label for="rc-phone">Contact Number for Super Admin <span>*</span></label>
                  <input
                    id="rc-phone"
                    name="contactPhone"
                    type="tel"
                    required
                    [(ngModel)]="contactPhone"
                    class="mn-oc-input"
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div class="mn-oc-field">
                  <label for="rc-note">Message / Reason (Optional)</label>
                  <input
                    id="rc-note"
                    name="reactivationNote"
                    type="text"
                    [(ngModel)]="reactivationNote"
                    class="mn-oc-input"
                    placeholder="Please reactivate my organization so I can complete the profile."
                  />
                </div>

                @if (errorMsg()) {
                  <div class="mn-oc-error">{{ errorMsg() }}</div>
                }

                <div style="display: flex; gap: 10px;">
                  <button type="submit" class="mn-oc-submit" style="flex: 1;" [disabled]="isSaving()">
                    {{ isSaving() ? 'Sending Request...' : 'Request Super Admin' }}
                  </button>
                  <button
                    type="button"
                    (click)="logoutNow()"
                    style="height: 44px; padding: 0 18px; border-radius: 10px; border: 1px solid #cbd5e1; background: #ffffff; color: #334155; font-weight: 600; cursor: pointer;"
                  >
                    Sign Out
                  </button>
                </div>
              </form>
            }
          </div>
        </div>
      </div>
    } @else if (isOpen()) {
      <div class="mn-oc-backdrop" role="dialog" aria-modal="true" aria-labelledby="org-complete-title">
        <div class="mn-oc-card" (click)="$event.stopPropagation()">
          <div class="mn-oc-head">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="mn-oc-badge">Mandatory Organization Verification</span>
              <span
                style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 999px; background: rgba(220, 38, 38, 0.25); color: #fecaca; border: 1px solid rgba(248, 113, 113, 0.5);"
              >
                Auto-Suspend In: {{ formattedGraceTimer }}
              </span>
            </div>
            <h2 id="org-complete-title">Complete Full Organization Details</h2>
            <p>
              Your organization <strong>{{ orgName() }}</strong> is approved. Complete your full contact, address, and registration details below to unlock your workspace.
            </p>
          </div>

          <form class="mn-oc-body" (ngSubmit)="submitProfile()" novalidate>
            <div class="mn-oc-grid-2">
              <div class="mn-oc-field">
                <label for="oc-phone">Organization / Owner Phone <span>*</span></label>
                <input
                  id="oc-phone"
                  name="phone"
                  type="tel"
                  required
                  [(ngModel)]="phone"
                  class="mn-oc-input"
                  placeholder="+91 98765 43210"
                />
              </div>
              <div class="mn-oc-field">
                <label for="oc-reg">Registration / GST / Affiliation No.</label>
                <input
                  id="oc-reg"
                  name="registrationNumber"
                  type="text"
                  [(ngModel)]="registrationNumber"
                  class="mn-oc-input"
                  placeholder="Optional"
                />
              </div>
            </div>

            <div class="mn-oc-grid-3">
              <div class="mn-oc-field">
                <label for="oc-country">Country <span>*</span></label>
                <input
                  id="oc-country"
                  name="country"
                  type="text"
                  required
                  [(ngModel)]="country"
                  class="mn-oc-input"
                  placeholder="India"
                />
              </div>
              <div class="mn-oc-field">
                <label for="oc-state">State <span>*</span></label>
                <input
                  id="oc-state"
                  name="state"
                  type="text"
                  required
                  [(ngModel)]="state"
                  class="mn-oc-input"
                  placeholder="Maharashtra"
                />
              </div>
              <div class="mn-oc-field">
                <label for="oc-city">City <span>*</span></label>
                <input
                  id="oc-city"
                  name="city"
                  type="text"
                  required
                  [(ngModel)]="city"
                  class="mn-oc-input"
                  placeholder="Pune"
                />
              </div>
            </div>

            <div class="mn-oc-grid-2">
              <div class="mn-oc-field">
                <label for="oc-zip">Postal / PIN Code <span>*</span></label>
                <input
                  id="oc-zip"
                  name="postalCode"
                  type="text"
                  required
                  [(ngModel)]="postalCode"
                  class="mn-oc-input"
                  placeholder="411001"
                />
              </div>
              <div class="mn-oc-field">
                <label for="oc-web">Website</label>
                <input
                  id="oc-web"
                  name="website"
                  type="url"
                  [(ngModel)]="website"
                  class="mn-oc-input"
                  placeholder="https://example.com"
                />
              </div>
            </div>

            <div class="mn-oc-field">
              <label for="oc-addr">Full Street Address <span>*</span></label>
              <input
                id="oc-addr"
                name="address"
                type="text"
                required
                [(ngModel)]="address"
                class="mn-oc-input"
                placeholder="Street, Area, Landmark"
              />
            </div>

            @if (errorMsg()) {
              <div class="mn-oc-error">{{ errorMsg() }}</div>
            }

            <button type="submit" class="mn-oc-submit" [disabled]="isSaving()">
              {{ isSaving() ? 'Saving Details...' : 'Save & Unlock Full Workspace' }}
            </button>
          </form>
        </div>
      </div>
    }
  `,
})
export class OrgProfileCompletionModalComponent implements OnDestroy {
  readonly isOpen = signal(false);
  readonly isAutoSuspendedLocked = signal(false);
  readonly isSaving = signal(false);
  readonly orgName = signal('Your Organization');
  readonly maskedEmail = signal('***');
  readonly reactivationSentAt = signal<string | null>(null);
  readonly errorMsg = signal('');
  readonly graceRemainingSeconds = signal(THREE_DAYS_MS / 1000);
  readonly suspendRemainingSeconds = signal(0);

  contactPhone = '';
  reactivationNote = '';
  phone = '';
  country = 'India';
  state = '';
  city = '';
  postalCode = '';
  address = '';
  registrationNumber = '';
  website = '';

  private timerId: ReturnType<typeof setTimeout> | null = null;
  private countdownId: ReturnType<typeof setInterval> | null = null;
  private checkedOrgId: string | null = null;
  private activeOrgId: string | null = null;

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if ((this.isOpen() || this.isAutoSuspendedLocked()) && e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  constructor(
    private readonly authService: AuthService,
    private readonly http: HttpClient,
    private readonly toast: ToastService,
  ) {
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.onKeyDown, true);
    }

    effect(() => {
      const user = this.authService.currentUser();
      const authenticated = this.authService.isAuthenticated();

      if (!authenticated || !user || user.role !== 'owner' || !user.organizationId) {
        this.clearTimer();
        this.checkedOrgId = null;
        this.activeOrgId = null;
        this.isOpen.set(false);
        this.isAutoSuspendedLocked.set(false);
        return;
      }

      if (this.checkedOrgId === user.organizationId) {
        return;
      }

      this.checkedOrgId = user.organizationId;
      void this.evaluateOrganizationProfile(user.organizationId);
    });
  }

  ngOnDestroy(): void {
    this.clearTimer();
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.onKeyDown, true);
    }
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.countdownId !== null) {
      clearInterval(this.countdownId);
      this.countdownId = null;
    }
  }

  get formattedGraceTimer(): string {
    return this.formatDuration(this.graceRemainingSeconds());
  }

  get formattedSuspendTimer(): string {
    return this.formatDuration(this.suspendRemainingSeconds());
  }

  private formatDuration(totalSec: number): string {
    const total = Math.max(0, totalSec);
    const days = Math.floor(total / 86400);
    const hrs = Math.floor((total % 86400) / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return days > 0 ? `${days}d ${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }

  private startSuspendCountdown(suspendRemainingMs: number): void {
    if (this.countdownId !== null) {
      clearInterval(this.countdownId);
      this.countdownId = null;
    }
    const endClientMs = Date.now() + Math.max(0, suspendRemainingMs);
    const updateTick = () => {
      const remSec = Math.max(0, Math.ceil((endClientMs - Date.now()) / 1000));
      this.suspendRemainingSeconds.set(remSec);
      if (remSec <= 0) {
        if (this.countdownId !== null) {
          clearInterval(this.countdownId);
          this.countdownId = null;
        }
        void this.refreshStatus();
      }
    };
    updateTick();
    this.countdownId = setInterval(updateTick, 1000);
  }

  private startGraceCountdown(suspendDelayMs: number): void {
    if (this.countdownId !== null) {
      clearInterval(this.countdownId);
      this.countdownId = null;
    }
    const deadlineClientMs = Date.now() + Math.max(0, suspendDelayMs);
    const updateTick = () => {
      const remSec = Math.max(0, Math.ceil((deadlineClientMs - Date.now()) / 1000));
      this.graceRemainingSeconds.set(remSec);
      if (remSec <= 0) {
        if (this.countdownId !== null) {
          clearInterval(this.countdownId);
          this.countdownId = null;
        }
        void this.handleOverdueSuspension();
      }
    };
    updateTick();
    this.countdownId = setInterval(updateTick, 1000);
  }

  private async handleOverdueSuspension(): Promise<void> {
    if (!this.authService.isAuthenticated()) return;
    try {
      await firstValueFrom(this.http.post(API_ENDPOINTS.organizations.suspendOverdue, {}));
    } catch {
      // ignore if already suspended
    }
    this.clearTimer();
    this.isOpen.set(false);
    this.isAutoSuspendedLocked.set(true);
    this.toast.error(
      '3-day profile completion deadline expired. Your organization is suspended for 1 hour.',
      'Organization Auto-Suspended',
    );
    if (this.activeOrgId) {
      await this.evaluateOrganizationProfile(this.activeOrgId);
    }
  }

  logoutNow(): void {
    this.authService.logout();
  }

  async refreshStatus(): Promise<void> {
    if (this.activeOrgId) {
      await this.evaluateOrganizationProfile(this.activeOrgId);
    }
  }

  async submitReactivationRequest(): Promise<void> {
    this.errorMsg.set('');
    if (this.contactPhone.trim().length < 8) {
      this.errorMsg.set('Please enter a valid contact number (minimum 8 digits).');
      return;
    }
    this.isSaving.set(true);
    try {
      const res = await firstValueFrom(
        this.http.post<{ reactivationRequestedAt?: string }>(
          API_ENDPOINTS.organizations.requestReactivation,
          {
            contactPhone: this.contactPhone.trim(),
            ...(this.reactivationNote.trim() ? { note: this.reactivationNote.trim() } : {}),
          },
        ),
      );
      this.reactivationSentAt.set(res?.reactivationRequestedAt || new Date().toISOString());
      this.toast.success('Reactivation request sent to Super Admin.');
    } catch (err) {
      const msg =
        err instanceof HttpErrorResponse
          ? (Array.isArray(err.error?.message) ? err.error.message[0] : err.error?.message) ||
            'Failed to submit reactivation request.'
          : 'Failed to submit reactivation request.';
      this.errorMsg.set(String(msg));
    } finally {
      this.isSaving.set(false);
    }
  }

  private async evaluateOrganizationProfile(orgId: string): Promise<void> {
    try {
      const org = await firstValueFrom(
        this.http.get<OrgCurrentResponse>(API_ENDPOINTS.organizations.current),
      );
      if (!org) return;

      this.activeOrgId = org.id;
      this.orgName.set(org.name);
      this.maskedEmail.set(org.maskedEmail || '***');

      if (org.profileBlocked) {
        this.clearTimer();
        this.isOpen.set(false);
        this.isAutoSuspendedLocked.set(false);
        this.toast.error(
          'Your organization has been permanently blocked for not completing profile verification after repeated warnings.',
          'Organization Blocked',
        );
        this.authService.logout();
        return;
      }

      if (org.status === 'SUSPENDED') {
        this.clearTimer();
        this.isOpen.set(false);
        this.contactPhone = org.reactivationContactPhone || org.phone || '';
        this.reactivationNote = org.reactivationNote || '';
        this.reactivationSentAt.set(org.reactivationRequestedAt ?? null);
        this.isAutoSuspendedLocked.set(true);
        return;
      }

      this.isAutoSuspendedLocked.set(false);
      this.suspendRemainingSeconds.set(0);

      if (org.status !== 'APPROVED' || org.profileCompleted) {
        this.clearTimer();
        this.isOpen.set(false);
        return;
      }

      this.phone = org.phone || '';
      this.country = org.country || 'India';
      this.state = org.state || '';
      this.city = org.city || '';
      this.postalCode = org.postalCode || '';
      this.address = org.address || '';
      this.registrationNumber = org.registrationNumber || '';
      this.website = org.website || '';

      const serverNowMs = org.serverNow ? new Date(org.serverNow).getTime() : Date.now();
      const popupAtMs = org.popupAt ? new Date(org.popupAt).getTime() : serverNowMs + FIVE_MINUTES_MS;
      const suspendAtMs = org.suspendAt ? new Date(org.suspendAt).getTime() : popupAtMs + THREE_DAYS_MS;

      const popupDelayMs = Math.max(0, popupAtMs - serverNowMs);
      const suspendDelayMs = Math.max(0, suspendAtMs - serverNowMs);

      this.clearTimer();
      if (suspendDelayMs === 0) {
        await this.handleOverdueSuspension();
        return;
      }

      if (popupDelayMs === 0) {
        this.isOpen.set(true);
        this.startGraceCountdown(suspendDelayMs);
      } else {
        this.timerId = setTimeout(() => {
          if (this.authService.isAuthenticated()) {
            this.isOpen.set(true);
            this.startGraceCountdown(Math.max(0, suspendAtMs - popupAtMs));
          }
        }, popupDelayMs);
      }
    } catch {
      // ignore if user lacks access or token expired
    }
  }

  async submitProfile(): Promise<void> {
    this.errorMsg.set('');
    if (
      this.phone.trim().length < 8 ||
      !this.country.trim() ||
      !this.state.trim() ||
      !this.city.trim() ||
      !this.postalCode.trim() ||
      this.address.trim().length < 5
    ) {
      this.errorMsg.set('Please fill all required fields (Phone min 8 chars, Country, State, City, Postal Code, Address min 5 chars).');
      return;
    }

    this.isSaving.set(true);
    try {
      await firstValueFrom(
        this.http.patch(API_ENDPOINTS.organizations.completeProfile, {
          phone: this.phone.trim(),
          country: this.country.trim(),
          state: this.state.trim(),
          city: this.city.trim(),
          postalCode: this.postalCode.trim(),
          address: this.address.trim(),
          ...(this.registrationNumber.trim() ? { registrationNumber: this.registrationNumber.trim() } : {}),
          ...(this.website.trim() ? { website: this.website.trim() } : {}),
        }),
      );

      this.clearTimer();
      this.toast.success('Organization details saved! Full workspace unlocked.');
      this.isOpen.set(false);
    } catch (err) {
      const msg =
        err instanceof HttpErrorResponse
          ? (Array.isArray(err.error?.message) ? err.error.message[0] : err.error?.message) || 'Failed to save organization details.'
          : 'Failed to save organization details.';
      this.errorMsg.set(String(msg));
    } finally {
      this.isSaving.set(false);
    }
  }
}
