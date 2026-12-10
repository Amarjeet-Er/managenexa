import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, Input, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../auth/services/auth.service';
import { API_ENDPOINTS } from '../core/api-endpoints';
import { ToastService } from '../shared/services/toast.service';

export type OperationsTab = 'overview' | 'shifts' | 'production' | 'inventory' | 'tasks' | 'expenses' | 'notices';

@Component({
  selector: 'app-operations-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mn-sa-workspace">
      <!-- OVERVIEW: Clean KPI Cards only -->
      @if (activeTab === 'overview') {
        <div class="mn-sa-kpi-grid">
          <div class="mn-sa-kpi is-accent-blue">
            <span>Active Members</span>
            <strong>{{ overview?.activeMembers ?? 0 }}</strong>
            <small class="is-blue">{{ auth.currentUser()?.organizationName }}</small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="navigateSection('shifts')">
            <span>{{ isFactory() ? 'Shifts & Lines' : 'Schedules & Events' }}</span>
            <strong>{{ overview?.shiftsCount ?? 0 }}</strong>
            <small class="is-blue">Active schedules</small>
          </div>
          @if (isFactory()) {
            <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="navigateSection('production')">
              <span>Production Batches</span>
              <strong>{{ overview?.productionCount ?? 0 }}</strong>
              <small class="is-green">Plant output</small>
            </div>
          }
          <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="navigateSection('inventory')">
            <span>{{ isFactory() ? 'Raw Material & Stock' : 'Resources & Stock' }}</span>
            <strong>{{ overview?.inventoryCount ?? 0 }}</strong>
            <small class="is-orange">Inventory items</small>
          </div>
          <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="navigateSection('tasks')">
            <span>{{ isFactory() ? 'Worker Tasks & Safety' : 'Tasks & Work Items' }}</span>
            <strong>{{ overview?.tasksCount ?? 0 }}</strong>
            <small class="is-blue">Assigned operations</small>
          </div>
          <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="navigateSection('expenses')">
            <span>Total Expenses</span>
            <strong>₹{{ (overview?.totalExpenseAmount ?? 0) | number:'1.0-2' }}</strong>
            <small class="is-orange">{{ overview?.expensesCount ?? 0 }} entries</small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="navigateSection('notices')">
            <span>Notices &amp; Circulars</span>
            <strong>{{ overview?.noticesCount ?? 0 }}</strong>
            <small class="is-blue">Announcements</small>
          </div>
        </div>
      }

      <!-- OPERATIONAL MODULE LIST VIEW -->
      @if (activeTab !== 'overview') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3 style="display:flex;align-items:center;gap:8px;">
                {{ sectionTitle() }} ({{ filteredItems().length }})
                @if (loading) {
                  <span class="mn-op-spinner" aria-label="Loading"></span>
                }
              </h3>
              <p>{{ sectionSubtitle() }}</p>
            </div>
            <div class="mn-sa-filter-row" style="display:flex;gap:8px;flex-wrap:wrap;">
              <input class="mn-sa-input" [(ngModel)]="searchTerm" placeholder="Search..." />
              @if (canMutate()) {
                <button type="button" class="mn-sa-save-btn" (click)="openAddModal()">+ Add {{ singularLabel() }}</button>
              }
            </div>
          </div>

          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category / Unit</th>
                  @if (activeTab === 'production' || activeTab === 'inventory') { <th>Quantity</th> }
                  @if (activeTab === 'expenses') { <th>Amount</th> }
                  @if (activeTab === 'tasks' || activeTab === 'shifts') { <th>Assigned / Lead</th> }
                  <th>Date</th>
                  <th>Status</th>
                  @if (canMutate() || isWorkerOrEmployee()) { <th>Actions</th> }
                </tr>
              </thead>
              <tbody>
                @for (item of filteredItems(); track item.id) {
                  <tr>
                    <td>
                      <strong>{{ item.title }}</strong>
                      @if (item.notes) { <small>{{ item.notes }}</small> }
                    </td>
                    <td><span class="mn-sa-cat-badge">{{ item.category || 'General' }}</span></td>
                    @if (activeTab === 'production' || activeTab === 'inventory') {
                      <td>{{ item.quantity ?? 0 }} {{ item.unit || 'Units' }}</td>
                    }
                    @if (activeTab === 'expenses') {
                      <td><strong>₹{{ item.amount ?? 0 }}</strong></td>
                    }
                    @if (activeTab === 'tasks' || activeTab === 'shifts') {
                      <td>{{ item.assignedTo || 'All' }}</td>
                    }
                    <td>{{ item.scheduledDate || (item.createdAt | date:'shortDate') }}</td>
                    <td><span class="mn-sa-status is-active">{{ item.status }}</span></td>
                    @if (canMutate() || isWorkerOrEmployee()) {
                      <td style="white-space:nowrap;">
                        @if (activeTab === 'tasks' && item.status !== 'COMPLETED') {
                          <button type="button" class="mn-sa-btn-view" (click)="markCompleted(item)">Complete</button>
                        }
                        @if (canMutate()) {
                          <button type="button" class="mn-sa-btn-view" (click)="editItem(item)">Edit</button>
                          <button type="button" class="mn-sa-btn-suspend" (click)="deleteItem(item)">Delete</button>
                        }
                      </td>
                    }
                  </tr>
                } @empty {
                  <tr><td colspan="7" class="mn-hw-empty">No records found yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- ADD / EDIT MODAL -->
      @if (showModal && canMutate()) {
        <div class="mn-hw-modal-backdrop" (click)="closeModal()">
          <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
            <div class="mn-hw-receipt-head">
              <div>
                <span class="mn-sa-cat-badge">{{ sectionTitle() }}</span>
                <h3>{{ editingId ? 'Edit ' + singularLabel() : 'Add ' + singularLabel() }}</h3>
              </div>
              <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Close</button>
            </div>

            <form class="mn-hw-form mn-hw-form-modal" (ngSubmit)="saveItem()">
              <div class="mn-hw-field">
                <label>Title *</label>
                <input class="mn-sa-input" [(ngModel)]="form.title" name="opTitle" placeholder="Enter title *" required />
              </div>
              <div class="mn-hw-field">
                <label>Category / Line</label>
                <input class="mn-sa-input" [(ngModel)]="form.category" name="opCat" placeholder="e.g. Assembly, Safety, Admin" />
              </div>
              @if (activeTab === 'production' || activeTab === 'inventory') {
                <div class="mn-hw-field">
                  <label>Quantity</label>
                  <input class="mn-sa-input" type="number" [(ngModel)]="form.quantity" name="opQty" min="0" />
                </div>
                <div class="mn-hw-field">
                  <label>Unit</label>
                  <input class="mn-sa-input" [(ngModel)]="form.unit" name="opUnit" placeholder="Kg / Pcs / Box" />
                </div>
              }
              @if (activeTab === 'expenses') {
                <div class="mn-hw-field">
                  <label>Amount (₹) *</label>
                  <input class="mn-sa-input" type="number" [(ngModel)]="form.amount" name="opAmt" min="0" required />
                </div>
              }
              @if (activeTab === 'tasks' || activeTab === 'shifts') {
                <div class="mn-hw-field">
                  <label>Assigned To / Supervisor</label>
                  <input class="mn-sa-input" [(ngModel)]="form.assignedTo" name="opAssign" placeholder="Name / Team" />
                </div>
              }
              <div class="mn-hw-field">
                <label>Date</label>
                <input class="mn-sa-input" type="date" [(ngModel)]="form.scheduledDate" name="opDate" />
              </div>
              <div class="mn-hw-field">
                <label>Status</label>
                <select class="mn-sa-input" [(ngModel)]="form.status" name="opStatus">
                  <option value="ACTIVE">Active</option>
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </div>
              <div class="mn-hw-field" style="grid-column: 1 / -1;">
                <label>Notes / Details</label>
                <input class="mn-sa-input" [(ngModel)]="form.notes" name="opNotes" placeholder="Additional details..." />
              </div>

              <div class="mn-hw-form-actions">
                <button type="button" class="mn-sa-btn-view" (click)="closeModal()">Cancel</button>
                <button type="submit" class="mn-sa-save-btn" [disabled]="saving">
                  {{ saving ? 'Saving...' : (editingId ? 'Update' : 'Save') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: var(--mn-font-sans, inherit); }
    .mn-sa-workspace { display: flex; flex-direction: column; gap: 20px; }
    .mn-sa-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; }
    .mn-sa-kpi { background: var(--mn-surface, #ffffff); border: var(--mn-border, 1px solid #e2e8f0); border-radius: 14px; padding: 18px 20px; display: flex; flex-direction: column; gap: 6px; box-shadow: var(--mn-shadow-card, 0 2px 8px rgba(15,23,42,.04)); border-top: 3px solid var(--mn-blue, #2563eb); }
    .mn-sa-kpi.is-accent-indigo { border-top-color: #6366f1; }
    .mn-sa-kpi.is-accent-emerald { border-top-color: #10b981; }
    .mn-sa-kpi.is-accent-amber { border-top-color: #f59e0b; }
    .mn-sa-kpi span { font-size: 12px; font-weight: 600; color: var(--mn-text-muted, #64748b); }
    .mn-sa-kpi strong { font-size: 26px; font-weight: 800; color: var(--mn-text-heading, #0f172a); line-height: 1.1; }
    .mn-sa-kpi small { font-size: 12px; color: var(--mn-text-muted, #64748b); }
    .mn-sa-card { background: var(--mn-surface, #ffffff); border: var(--mn-border, 1px solid #e2e8f0); border-radius: 16px; padding: 22px; box-shadow: var(--mn-shadow-card, 0 2px 10px rgba(15,23,42,.05)); }
    .mn-sa-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
    .mn-sa-card-head h3 { margin: 0 0 4px; font-size: 18px; font-weight: 700; color: var(--mn-text-heading, #0f172a); }
    .mn-sa-card-head p { margin: 0; font-size: 13px; color: var(--mn-text-muted, #64748b); }
    .mn-sa-input { height: 38px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--mn-border-color, #cbd5e1); background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-body, #0f172a); font-size: 13px; outline: none; }
    .mn-sa-table-wrap { width: 100%; overflow-x: auto; }
    .mn-sa-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .mn-sa-table th { text-align: left; padding: 11px 12px; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--mn-text-muted, #64748b); border-bottom: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-sa-table td { padding: 12px; border-bottom: 1px solid var(--mn-border-color, #e2e8f0); color: var(--mn-text-body, #334155); vertical-align: middle; }
    .mn-sa-table td small { display: block; font-size: 11.5px; color: var(--mn-text-muted, #64748b); margin-top: 2px; }
    .mn-sa-save-btn { height: 38px; padding: 0 16px; border-radius: 10px; border: none; background: linear-gradient(135deg, #2563eb, #4f46e5); color: #ffffff; font-size: 13px; font-weight: 600; cursor: pointer; }
    .mn-sa-btn-view { height: 34px; padding: 0 12px; border-radius: 9px; border: 1px solid var(--mn-border-color, #cbd5e1); background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-body, #334155); font-size: 12.5px; font-weight: 600; cursor: pointer; margin-right: 6px; }
    .mn-sa-btn-suspend { height: 34px; padding: 0 12px; border-radius: 9px; border: 1px solid rgba(239,68,68,.35); background: rgba(239,68,68,.1); color: #ef4444; font-size: 12.5px; font-weight: 600; cursor: pointer; }
    .mn-sa-cat-badge { display: inline-block; padding: 3px 9px; border-radius: 999px; background: rgba(37,99,235,.12); color: #60a5fa; font-size: 11.5px; font-weight: 600; }
    .mn-sa-status.is-active { display: inline-block; padding: 3px 9px; border-radius: 999px; background: rgba(16,185,129,.14); color: #10b981; font-size: 11.5px; font-weight: 700; }
    .mn-sa-toast { padding: 10px 14px; border-radius: 10px; font-size: 13px; font-weight: 600; }
    .mn-sa-toast.is-danger { background: rgba(239,68,68,.12); color: #ef4444; border: 1px solid rgba(239,68,68,.3); }
    .mn-sa-toast.is-success { background: rgba(16,185,129,.12); color: #10b981; border: 1px solid rgba(16,185,129,.3); }
    .mn-op-spinner { width: 16px; height: 16px; border: 2px solid rgba(37,99,235,.25); border-top-color: #2563eb; border-radius: 50%; display: inline-block; animation: mnSpin .7s linear infinite; }
    @keyframes mnSpin { to { transform: rotate(360deg); } }
    .mn-hw-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; padding: 16px; border-radius: 12px; background: var(--mn-surface-muted, #f8fafc); border: var(--mn-border, 1px solid #e2e8f0); }
    .mn-hw-field { display: flex; flex-direction: column; gap: 5px; }
    .mn-hw-field label { font-size: 11.5px; font-weight: 700; color: var(--mn-text-muted, #475569); }
    .mn-hw-form-actions { grid-column: 1 / -1; display: flex; justify-content: flex-end; gap: 10px; padding-top: 6px; border-top: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-hw-empty { padding: 24px; text-align: center; color: var(--mn-text-muted, #64748b); font-size: 13px; }
    .mn-hw-modal-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,.58); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1200; }
    .mn-hw-modal-card { width: min(700px, 100%); max-height: 90vh; overflow-y: auto; background: var(--mn-surface, #ffffff); border: var(--mn-border, 1px solid #cbd5e1); border-radius: 16px; padding: 22px; color: var(--mn-text-body, #0f172a); display: flex; flex-direction: column; gap: 16px; box-shadow: 0 24px 60px rgba(15,23,42,.25); }
    .mn-hw-receipt-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .mn-hw-receipt-head h3 { margin: 4px 0 0; font-size: 18px; color: var(--mn-text-heading, #0f172a); }
  `],
})
export class OperationsWorkspaceComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);
  private hasInitialized = false;

  @Input() set initialTab(tab: OperationsTab | undefined) {
    if (tab && tab !== this.activeTab) {
      this.activeTab = tab;
      if (this.hasInitialized) {
        this.loadTabData(tab);
      }
    }
  }

  activeTab: OperationsTab = 'overview';
  overview: any = null;
  items: any[] = [];
  searchTerm = '';
  loading = false;
  saving = false;
  showModal = false;
  editingId: string | null = null;
  errorMsg = '';
  successMsg = '';

  form = {
    title: '',
    category: '',
    quantity: 0,
    unit: 'PCS',
    amount: 0,
    assignedTo: '',
    scheduledDate: new Date().toISOString().slice(0, 10),
    status: 'ACTIVE',
    notes: '',
  };

  isFactory(): boolean {
    return this.auth.currentUser()?.organizationType === 'factory';
  }

  isOwner(): boolean {
    return this.auth.currentUser()?.role === 'owner';
  }

  isWorkerOrEmployee(): boolean {
    const r = this.auth.currentUser()?.role;
    return r === 'employee';
  }

  canMutate(): boolean {
    return !this.isOwner() && !this.isWorkerOrEmployee();
  }

  ngOnInit(): void {
    this.hasInitialized = true;
    this.loadTabData(this.activeTab);
  }

  navigateSection(tab: OperationsTab): void {
    const role = this.auth.currentUser()?.role;
    if (role && tab !== 'overview') {
      void this.router.navigateByUrl(`/${role}/ops/${tab}`);
      return;
    }
    this.activeTab = tab;
    this.loadTabData(tab);
  }

  private typeForTab(tab: OperationsTab): string | undefined {
    const map: Record<string, string> = {
      shifts: 'SHIFT',
      production: 'PRODUCTION',
      inventory: 'INVENTORY',
      tasks: 'TASK',
      expenses: 'EXPENSE',
      notices: 'NOTICE',
    };
    return map[tab];
  }

  sectionTitle(): string {
    if (this.isFactory()) {
      const m: Record<string, string> = {
        shifts: 'Shifts & Lines',
        production: 'Production Batches',
        inventory: 'Raw Material & Stock',
        tasks: 'Worker Tasks & Safety',
        expenses: 'Plant Expenses',
        notices: 'Notices & Circulars',
      };
      return m[this.activeTab] || 'Operations';
    }
    const m: Record<string, string> = {
      shifts: 'Schedules & Events',
      production: 'Work Streams',
      inventory: 'Resources & Stock',
      tasks: 'Tasks & Work Items',
      expenses: 'Expenses & Budget',
      notices: 'Notices & Circulars',
    };
    return m[this.activeTab] || 'Operations';
  }

  sectionSubtitle(): string {
    return this.isOwner()
      ? 'Read-only A-to-Z operational view for Organization Owner.'
      : 'Manage live organization records.';
  }

  singularLabel(): string {
    const m: Record<string, string> = {
      shifts: this.isFactory() ? 'Shift / Line' : 'Schedule',
      production: 'Batch',
      inventory: 'Stock Item',
      tasks: 'Task',
      expenses: 'Expense',
      notices: 'Notice',
    };
    return m[this.activeTab] || 'Item';
  }

  filteredItems(): any[] {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) return this.items;
    return this.items.filter((i) => JSON.stringify(i).toLowerCase().includes(q));
  }

  loadTabData(tab: OperationsTab): void {
    this.errorMsg = '';
    this.loading = true;
    const done = () => {
      this.loading = false;
      this.cdr.markForCheck();
    };
    if (tab === 'overview') {
      this.http
        .get(API_ENDPOINTS.operations.overview)
        .pipe(finalize(done))
        .subscribe({
          next: (d) => {
            this.overview = d;
          },
          error: (err) => {
            this.toast.error(err?.error?.message || 'Failed to load overview.');
          },
        });
      return;
    }

    const type = this.typeForTab(tab);
    this.http
      .get<any[]>(API_ENDPOINTS.operations.items(type))
      .pipe(finalize(done))
      .subscribe({
        next: (rows) => {
          this.items = rows || [];
        },
        error: (err) => {
          this.toast.error(err?.error?.message || 'Failed to load items.');
        },
      });
  }

  openAddModal(): void {
    this.editingId = null;
    this.form = {
      title: '',
      category: '',
      quantity: 0,
      unit: 'PCS',
      amount: 0,
      assignedTo: '',
      scheduledDate: new Date().toISOString().slice(0, 10),
      status: this.activeTab === 'notices' ? 'PUBLISHED' : 'ACTIVE',
      notes: '',
    };
    this.showModal = true;
  }

  editItem(item: any): void {
    this.editingId = item.id;
    this.form = {
      title: item.title || '',
      category: item.category || '',
      quantity: Number(item.quantity || 0),
      unit: item.unit || 'PCS',
      amount: Number(item.amount || 0),
      assignedTo: item.assignedTo || '',
      scheduledDate: item.scheduledDate || new Date().toISOString().slice(0, 10),
      status: item.status || 'ACTIVE',
      notes: item.notes || '',
    };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingId = null;
  }

  saveItem(): void {
    if (this.saving || !this.form.title.trim()) return;
    const type = this.typeForTab(this.activeTab);
    if (!type) return;

    this.saving = true;
    this.errorMsg = '';
    const basePayload = {
      title: this.form.title.trim(),
      category: this.form.category?.trim() || undefined,
      quantity: Number(this.form.quantity || 0),
      unit: this.form.unit?.trim() || undefined,
      amount: Number(this.form.amount || 0),
      assignedTo: this.form.assignedTo?.trim() || undefined,
      scheduledDate: this.form.scheduledDate || undefined,
      status: this.form.status,
      notes: this.form.notes?.trim() || undefined,
    };

    const req$ = this.editingId
      ? this.http.patch(API_ENDPOINTS.operations.item(this.editingId), basePayload)
      : this.http.post(API_ENDPOINTS.operations.createItem, { type, ...basePayload });

    req$
      .pipe(
        finalize(() => {
          this.saving = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          const wasEdit = !!this.editingId;
          this.closeModal();
          this.toast.success(wasEdit ? 'Updated successfully.' : 'Saved successfully.');
          this.loadTabData(this.activeTab);
        },
        error: (err) => {
          const msg = err?.error?.message;
          this.toast.error(Array.isArray(msg) ? msg.join(' • ') : (msg || 'Failed to save.'));
        },
      });
  }

  markCompleted(item: any): void {
    this.http.patch(API_ENDPOINTS.operations.item(item.id), { status: 'COMPLETED' }).subscribe({
      next: () => {
        this.toast.success('Marked as completed.');
        this.loadTabData(this.activeTab);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Update failed.'),
    });
  }

  deleteItem(item: any): void {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    this.http.delete(API_ENDPOINTS.operations.item(item.id)).subscribe({
      next: () => {
        this.toast.success('Deleted successfully.');
        this.loadTabData(this.activeTab);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Delete failed.'),
    });
  }
}
