import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, computed, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_ENDPOINTS } from '../../core/api-endpoints';
import { ToastService } from '../../shared/services/toast.service';

export interface ContactMessageItem {
  id: string;
  fullName: string;
  workEmail: string;
  organizationName: string | null;
  organizationType: string | null;
  subject: string;
  message: string;
  status: 'NEW' | 'READ' | 'RESOLVED';
  createdAt: string;
  updatedAt: string;
}

@Component({
  selector: 'app-super-admin-messages',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mn-sa-card">
      <div class="mn-sa-card-head">
        <div>
          <h3>Contact Us Messages</h3>
          <p>Inquiries submitted from the public Contact Us page.</p>
        </div>

        <div class="mn-sa-filter-row" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          @for (tab of statusTabs; track tab) {
            <button
              type="button"
              class="mn-sa-hero-btn"
              [class.is-primary]="selectedStatus() === tab"
              [class.is-secondary]="selectedStatus() !== tab"
              (click)="selectedStatus.set(tab)"
            >
              {{ tab }}
              @if (tab === 'NEW' && newCount() > 0) {
                ({{ newCount() }})
              }
            </button>
          }
          <button
            type="button"
            class="mn-sa-hero-btn is-secondary"
            [disabled]="isLoading()"
            (click)="loadMessages()"
          >
            {{ isLoading() ? 'Refreshing...' : 'Refresh' }}
          </button>
        </div>
      </div>

      <div class="mn-sa-audit-list">
        @for (msg of filteredMessages(); track msg.id) {
          <div class="mn-sa-audit-item">
            <div class="mn-sa-audit-top">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span
                  class="mn-sa-status"
                  [class.is-pending]="msg.status === 'NEW'"
                  [class.is-active]="msg.status === 'RESOLVED'"
                >
                  {{ msg.status }}
                </span>
                <strong>{{ msg.subject }}</strong>
              </div>
              <span class="mn-sa-audit-time">{{ msg.createdAt | date: 'medium' }}</span>
            </div>

            <p class="mn-sa-audit-action" style="white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;margin:8px 0;">
              {{ msg.message }}
            </p>

            <div class="mn-sa-audit-meta" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div style="display:flex;gap:14px;flex-wrap:wrap;">
                <span>From: <strong>{{ msg.fullName }}</strong> ({{ msg.workEmail }})</span>
                @if (msg.organizationName) {
                  <span>Org: {{ msg.organizationName }}</span>
                }
                @if (msg.organizationType) {
                  <span>Type: {{ msg.organizationType }}</span>
                }
              </div>

              <div style="display:flex;gap:8px;">
                @if (msg.status === 'NEW') {
                  <button
                    type="button"
                    class="mn-sa-btn-link"
                    [disabled]="updatingId() === msg.id"
                    (click)="updateStatus(msg.id, 'READ')"
                  >
                    Mark Read
                  </button>
                }
                @if (msg.status !== 'RESOLVED') {
                  <button
                    type="button"
                    class="mn-sa-btn-link"
                    [disabled]="updatingId() === msg.id"
                    (click)="updateStatus(msg.id, 'RESOLVED')"
                  >
                    Mark Resolved
                  </button>
                } @else {
                  <button
                    type="button"
                    class="mn-sa-btn-link"
                    [disabled]="updatingId() === msg.id"
                    (click)="updateStatus(msg.id, 'READ')"
                  >
                    Reopen
                  </button>
                }
              </div>
            </div>
          </div>
        } @empty {
          <p class="mn-sa-empty">
            {{ isLoading() ? 'Loading contact messages...' : 'No contact messages found.' }}
          </p>
        }
      </div>
    </div>
  `,
})
export class SuperAdminMessagesComponent implements OnInit {
  readonly statusTabs: Array<'ALL' | 'NEW' | 'READ' | 'RESOLVED'> = ['ALL', 'NEW', 'READ', 'RESOLVED'];
  readonly selectedStatus = signal<'ALL' | 'NEW' | 'READ' | 'RESOLVED'>('ALL');
  readonly messages = signal<ContactMessageItem[]>([]);
  readonly isLoading = signal(false);
  readonly updatingId = signal<string | null>(null);

  readonly newCount = computed(
    () => this.messages().filter((m) => m.status === 'NEW').length,
  );

  readonly filteredMessages = computed(() => {
    const filter = this.selectedStatus();
    if (filter === 'ALL') return this.messages();
    return this.messages().filter((m) => m.status === filter);
  });

  constructor(
    private readonly http: HttpClient,
    private readonly toast: ToastService,
  ) {}

  ngOnInit(): void {
    void this.loadMessages();
  }

  async loadMessages(): Promise<void> {
    this.isLoading.set(true);
    try {
      const items = await firstValueFrom(
        this.http.get<ContactMessageItem[]>(API_ENDPOINTS.superAdmin.contactMessages),
      );
      this.messages.set(items ?? []);
    } catch {
      this.toast.error('Could not load contact messages.', 'Load Failed');
    } finally {
      this.isLoading.set(false);
    }
  }

  async updateStatus(id: string, status: 'NEW' | 'READ' | 'RESOLVED'): Promise<void> {
    this.updatingId.set(id);
    try {
      await firstValueFrom(
        this.http.patch(API_ENDPOINTS.superAdmin.contactMessageStatus(id), { status }),
      );
      this.messages.update((list) =>
        list.map((m) => (m.id === id ? { ...m, status } : m)),
      );
      this.toast.success(`Message marked as ${status}.`, 'Updated');
    } catch {
      this.toast.error('Could not update message status.', 'Update Failed');
    } finally {
      this.updatingId.set(null);
    }
  }
}
