import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { API_ENDPOINTS } from '../core/api-endpoints';
import { LiveClassroomModalComponent, LiveRoomJoinInfo } from '../education/live-classroom-modal.component';
import { ToastService } from '../shared/services/toast.service';

@Component({
  selector: 'app-hospital-meetings',
  standalone: true,
  imports: [CommonModule, FormsModule, LiveClassroomModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mn-mt-card">
      <div class="mn-mt-head">
        <div>
          <h3>{{ canManage ? 'Hospital Staff Meetings' : 'My Scheduled Meetings' }} ({{ meetings.length }})</h3>
          <p>{{ canManage ? 'Schedule meetings, select employees, and send instant meeting notifications.' : 'Meetings scheduled by Hospital Owner or Admin where you are invited.' }}</p>
        </div>
        <div class="mn-mt-controls">
          <button type="button" class="mn-mt-btn-sm" (click)="load()">Refresh</button>
          @if (canManage) {
            <button type="button" class="mn-mt-btn-primary" (click)="showModal = true">+ Schedule Meeting</button>
          }
        </div>
      </div>

      <div class="mn-mt-table-wrap">
        <table class="mn-mt-table">
          <thead>
            <tr>
              <th>Code</th><th>Meeting Title</th><th>Date &amp; Time</th><th>Mode</th>
              <th>Invited Staff</th><th>Organizer</th><th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (m of meetings; track m.id) {
              <tr>
                <td><code>{{ m.meetingCode }}</code></td>
                <td>
                  <strong>{{ m.title }}</strong>
                  @if (m.agenda) { <div class="mn-mt-sub">{{ m.agenda }}</div> }
                </td>
                <td>{{ m.meetingDate }}<div class="mn-mt-sub">{{ m.meetingTime }} ({{ m.durationMinutes || 60 }}m)</div></td>
                <td><span class="mn-mt-badge is-info">In-App Live Camera</span></td>
                <td>
                  <span class="mn-mt-badge is-info">{{ (m.participants || []).length }} Selected</span>
                  <div class="mn-mt-sub">
                    @for (p of (m.participants || []).slice(0, 3); track p.userId) {
                      <span>{{ p.fullName }} ({{ p.roleName }})</span>@if (!$last) {<span>, </span>}
                    }
                    @if ((m.participants || []).length > 3) { <span> +{{ (m.participants || []).length - 3 }} more</span> }
                  </div>
                </td>
                <td>{{ m.createdByName }}<div class="mn-mt-sub">{{ m.createdByRole }}</div></td>
                <td>
                  <span class="mn-mt-badge" [class.is-ok]="m.status === 'Completed'" [class.is-bad]="m.status === 'Cancelled'">{{ m.status }}</span>
                </td>
                <td style="display:flex;gap:6px;flex-wrap:wrap;">
                  @if (m.status === 'Scheduled') {
                    <button type="button" class="mn-mt-btn-primary" style="padding:5px 10px;font-size:12px;" (click)="joinLiveMeeting(m)">
                      {{ canManage ? 'Start / Join Live' : 'Join Live Camera' }}
                    </button>
                  }
                  @if (canManage && m.status === 'Scheduled') {
                    <button type="button" class="mn-mt-btn-teal" (click)="updateStatus(m, 'Completed')">Complete</button>
                    <button type="button" class="mn-mt-btn-danger" (click)="updateStatus(m, 'Cancelled')">Cancel</button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="mn-mt-empty">No meetings scheduled yet.</td></tr>
            }
          </tbody>
        </table>
      </div>

      @if (showModal && canManage) {
        <div class="mn-mt-backdrop" (click)="showModal = false">
          <div class="mn-mt-modal" (click)="$event.stopPropagation()">
            <div class="mn-mt-head" style="margin-bottom:12px;">
              <div><h3>Schedule New Staff Meeting</h3><p>Selected employees will receive an immediate notification.</p></div>
              <button type="button" class="mn-mt-btn-sm" (click)="showModal = false">Close</button>
            </div>
            <form class="mn-mt-form" (ngSubmit)="createMeeting()">
              <div class="mn-mt-field"><label>Meeting Title *</label><input class="mn-mt-input" [(ngModel)]="form.title" name="mtTitle" placeholder="e.g. Monthly Clinical Review" required /></div>
              <div class="mn-mt-field"><label>Date *</label><input type="date" class="mn-mt-input" [(ngModel)]="form.meetingDate" name="mtDate" required /></div>
              <div class="mn-mt-field"><label>Time *</label><input type="time" class="mn-mt-input" [(ngModel)]="form.meetingTime" name="mtTime" required /></div>
              <div class="mn-mt-field"><label>Duration (Minutes) *</label><input type="number" min="15" max="240" class="mn-mt-input" [(ngModel)]="form.durationMinutes" name="mtDur" required /></div>
              <div class="mn-mt-field" style="grid-column:1/-1;"><label>Agenda / Notes</label><input class="mn-mt-input" [(ngModel)]="form.agenda" name="mtAgenda" placeholder="Key discussion topics..." /></div>

              <div class="mn-mt-field" style="grid-column:1/-1;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <label style="margin:0;">Select Employees ({{ selectedIds.size }} selected) *</label>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="mn-mt-btn-sm" (click)="selectAll()">Select All</button>
                    <button type="button" class="mn-mt-btn-sm" (click)="selectedIds.clear()">Clear</button>
                  </div>
                </div>
                <div class="mn-mt-emp-grid">
                  @for (emp of employees; track emp.userId) {
                    <label class="mn-mt-emp-item">
                      <input type="checkbox" [checked]="selectedIds.has(emp.userId)" (change)="toggleEmp(emp.userId)" />
                      <span><strong>{{ emp.fullName }}</strong> <small>({{ emp.roleName }} &bull; {{ emp.department }})</small></span>
                    </label>
                  } @empty {
                    <div class="mn-mt-sub">No active employees found in this hospital.</div>
                  }
                </div>
              </div>

              <div class="mn-mt-actions">
                <button type="button" class="mn-mt-btn-sm" (click)="showModal = false">Cancel</button>
                <button type="submit" class="mn-mt-btn-primary" [disabled]="saving">Schedule &amp; Notify Employees</button>
              </div>
            </form>
          </div>
        </div>
      }
      @if (activeLiveRoom) {
        <app-live-classroom-modal
          [room]="activeLiveRoom"
          apiBasePrefix="/hospital-staff/meetings"
          (closed)="onLiveClosed($event)"
        />
      }
    </div>
  `,
  styles: [`
    .mn-mt-card { margin-top: 16px; background: var(--mn-bg-card, #fff); border: 1px solid var(--mn-border-color, #e2e8f0); border-radius: 16px; padding: 16px; }
    .mn-mt-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; }
    .mn-mt-head h3 { margin: 0; font-size: 16px; }
    .mn-mt-head p { margin: 3px 0 0; font-size: 12.5px; color: #64748b; }
    .mn-mt-controls { display: flex; gap: 8px; align-items: center; }
    .mn-mt-table-wrap { overflow-x: auto; }
    .mn-mt-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .mn-mt-table th, .mn-mt-table td { text-align: left; padding: 10px; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
    .mn-mt-table th { font-size: 11.5px; text-transform: uppercase; color: #64748b; }
    .mn-mt-sub { font-size: 11.5px; color: #64748b; margin-top: 2px; }
    .mn-mt-badge { display: inline-block; padding: 3px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #fef3c7; color: #92400e; }
    .mn-mt-badge.is-ok { background: #dcfce7; color: #166534; }
    .mn-mt-badge.is-bad { background: #fee2e2; color: #991b1b; }
    .mn-mt-badge.is-info { background: #e0f2fe; color: #0369a1; }
    .mn-mt-btn-primary { border: 0; border-radius: 10px; padding: 8px 14px; background: #0284c7; color: #fff; font-weight: 600; font-size: 13px; cursor: pointer; }
    .mn-mt-btn-teal { border: 0; border-radius: 8px; padding: 5px 10px; background: #0d9488; color: #fff; font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-mt-btn-danger { border: 0; border-radius: 8px; padding: 5px 10px; background: #dc2626; color: #fff; font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-mt-btn-sm { border: 1px solid #cbd5e1; border-radius: 8px; padding: 6px 10px; background: transparent; font-size: 12px; cursor: pointer; color: inherit; }
    .mn-mt-empty { text-align: center; padding: 20px; color: #64748b; }
    .mn-mt-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,.5); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1200; }
    .mn-mt-modal { background: var(--mn-bg-card, #fff); border-radius: 16px; padding: 18px; width: min(720px, 100%); max-height: 90vh; overflow-y: auto; }
    .mn-mt-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .mn-mt-field { display: flex; flex-direction: column; gap: 4px; }
    .mn-mt-field label { font-size: 12px; font-weight: 600; color: #475569; }
    .mn-mt-input { border: 1px solid #cbd5e1; border-radius: 10px; padding: 7px 10px; font-size: 13px; background: var(--mn-bg-card, #fff); color: inherit; }
    .mn-mt-emp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; max-height: 200px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px; }
    .mn-mt-emp-item { display: flex; align-items: center; gap: 8px; font-size: 12.5px; cursor: pointer; }
    .mn-mt-actions { grid-column: 1 / -1; display: flex; justify-content: flex-end; gap: 8px; margin-top: 6px; }
  `],
})
export class HospitalMeetingsComponent implements OnInit {
  @Input() canManage = false;

  meetings: any[] = [];
  employees: any[] = [];
  selectedIds = new Set<string>();
  showModal = false;
  saving = false;
  activeLiveRoom: LiveRoomJoinInfo | null = null;
  form = {
    title: '',
    meetingDate: new Date().toISOString().slice(0, 10),
    meetingTime: '10:30',
    durationMinutes: 60,
    agenda: '',
  };

  constructor(
    private readonly http: HttpClient,
    private readonly cdr: ChangeDetectorRef,
    private readonly toast: ToastService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.http.get<any>(API_ENDPOINTS.hospitalStaff.meetings).subscribe({
      next: (res) => {
        this.meetings = res?.meetings || [];
        this.employees = res?.employees || [];
        this.cdr.markForCheck();
      },
      error: () => undefined,
    });
  }

  toggleEmp(id: string): void {
    if (this.selectedIds.has(id)) this.selectedIds.delete(id);
    else this.selectedIds.add(id);
  }

  selectAll(): void {
    this.employees.forEach((e) => this.selectedIds.add(e.userId));
  }

  createMeeting(): void {
    if (!this.form.title.trim() || !this.selectedIds.size) {
      this.toast.error('Please enter a meeting title and select at least one employee.');
      return;
    }
    this.saving = true;
    this.http.post(API_ENDPOINTS.hospitalStaff.meetings, { ...this.form, participantIds: Array.from(this.selectedIds) })
      .pipe(finalize(() => { this.saving = false; this.cdr.markForCheck(); }))
      .subscribe({
        next: () => {
          this.showModal = false;
          this.form.title = '';
          this.form.agenda = '';
          this.selectedIds.clear();
          this.toast.success('Meeting scheduled and selected employees notified.');
          this.load();
        },
        error: (err) => this.toast.error(err?.error?.message || 'Failed to schedule meeting.'),
      });
  }

  updateStatus(m: any, status: 'Completed' | 'Cancelled'): void {
    this.http.patch(API_ENDPOINTS.hospitalStaff.meetingStatus(m.id), { status }).subscribe({
      next: () => {
        this.toast.success(`Meeting marked ${status}.`);
        this.load();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to update meeting.'),
    });
  }

  joinLiveMeeting(m: any): void {
    this.http.get<LiveRoomJoinInfo>(API_ENDPOINTS.hospitalStaff.meetingJoin(m.id)).subscribe({
      next: (room) => {
        this.activeLiveRoom = room;
        this.cdr.markForCheck();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Unable to join live meeting room.'),
    });
  }

  onLiveClosed(ev: { ended?: boolean }): void {
    this.activeLiveRoom = null;
    if (ev?.ended) this.load();
    this.cdr.markForCheck();
  }
}
