import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, Input, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../auth/services/auth.service';
import { API_ENDPOINTS } from '../core/api-endpoints';
import { ToastService } from '../shared/services/toast.service';
import { MyPayslipsCardComponent } from './my-payslips-card.component';
import { HospitalMeetingsComponent } from './hospital-meetings.component';

export type NurseTab =
  | 'overview'
  | 'patients'
  | 'vitals'
  | 'tasks'
  | 'medicine-admin'
  | 'opd'
  | 'ipd'
  | 'care-notes'
  | 'monitoring'
  | 'medical-records'
  | 'duty-schedule'
  | 'leaves'
  | 'notifications'
  | 'my-payroll'
  | 'reports'
  | 'profile'
  | 'settings';

@Component({
  selector: 'app-nurse-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule, MyPayslipsCardComponent, HospitalMeetingsComponent],
  template: `
    <div class="mn-nr-wrap">
      <!-- Multi-Hospital Context & Switcher -->
      <div class="mn-nr-context-bar">
        <div class="mn-nr-context-left">
          <span class="mn-nr-badge-teal">{{ hospitalContext?.subType || 'Hospital' }}</span>
          <div>
            <strong>{{ hospitalContext?.organizationName || auth.currentUser()?.organizationName }}</strong>
            <small>
              {{ hospitalContext?.designation || 'Registered Nurse' }}
              &bull; Ward: {{ hospitalContext?.wardAccess || 'General / OPD / ICU' }}
              &bull; Shift: {{ hospitalContext?.shiftTimings || '07:00 AM - 03:00 PM' }}
            </small>
          </div>
        </div>
        <div class="mn-nr-context-right">
          @if (hospitals.length > 0) {
            <label class="mn-nr-switch-label" for="nr-hosp-switch">Hospital:</label>
            <select
              id="nr-hosp-switch"
              class="mn-nr-select"
              [ngModel]="selectedHospitalId"
              (ngModelChange)="switchHospital($event)"
              [disabled]="switchingHospital"
            >
              @for (h of hospitals; track h.organizationId) {
                <option [value]="h.organizationId">{{ h.organizationName }} ({{ h.subType }})</option>
              }
            </select>
          }
          @if (loading) {
            <span class="mn-nr-spinner" aria-label="Loading"></span>
          }
        </div>
      </div>

      @if (loading) {
        <div class="mn-nr-loading-bar" aria-label="Loading"><span></span></div>
      }

      <!-- 1. DASHBOARD OVERVIEW -->
      @if (activeTab === 'overview') {
        <div class="mn-nr-kpi-grid">
          <div class="mn-nr-kpi is-blue" (click)="goTab('patients')"><span>Total Assigned Patients</span><strong>{{ overview?.summary?.totalAssignedPatients ?? 0 }}</strong><small>Hospital roster</small></div>
          <div class="mn-nr-kpi is-teal" (click)="goTab('ipd')"><span>Today's Patient Admissions</span><strong>{{ overview?.summary?.todayAdmissions ?? 0 }}</strong><small>Ward intake today</small></div>
          <div class="mn-nr-kpi is-amber" (click)="goTab('tasks')"><span>Pending Nursing Tasks</span><strong>{{ overview?.summary?.pendingNursingTasks ?? 0 }}</strong><small>Action needed</small></div>
          <div class="mn-nr-kpi is-green" (click)="goTab('tasks')"><span>Completed Nursing Tasks</span><strong>{{ overview?.summary?.completedNursingTasks ?? 0 }}</strong><small>Finished care</small></div>
          <div class="mn-nr-kpi is-blue" (click)="goTab('ipd')"><span>Total Ward Patients</span><strong>{{ overview?.summary?.totalWardPatients ?? 0 }}</strong><small>Active IPD beds</small></div>
          <div class="mn-nr-kpi is-amber" (click)="goTab('vitals')"><span>Pending Vitals</span><strong>{{ overview?.summary?.pendingVitals ?? 0 }}</strong><small>Due today</small></div>
          <div class="mn-nr-kpi is-teal" (click)="goTab('medicine-admin')"><span>Medicine Admin Tasks</span><strong>{{ overview?.summary?.medicineAdministrationTasks ?? 0 }}</strong><small>Approved Rx</small></div>
          <div class="mn-nr-kpi is-indigo" (click)="goTab('tasks')"><span>Upcoming Patient Care Tasks</span><strong>{{ overview?.summary?.upcomingCareTasks ?? 0 }}</strong><small>Scheduled care</small></div>
        </div>

        <div class="mn-nr-overview-grid">
          <div class="mn-nr-card">
            <div class="mn-nr-card-head"><h3>Today's Nursing Tasks</h3><button type="button" class="mn-nr-btn-sm" (click)="goTab('tasks')">All Tasks</button></div>
            <div class="mn-nr-table-wrap">
              <table class="mn-nr-table">
                <thead><tr><th>Task</th><th>Patient</th><th>Status</th></tr></thead>
                <tbody>
                  @for (t of overview?.todaysNursingTasks || []; track t.id) {
                    <tr><td><strong>{{ t.title }}</strong></td><td>{{ t.patientName }}</td><td><span [class]="statusClass(t.status)">{{ t.status }}</span></td></tr>
                  } @empty { <tr><td colspan="3" class="mn-nr-empty">No nursing tasks scheduled today.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>

          <div class="mn-nr-card">
            <div class="mn-nr-card-head"><h3>Assigned Patients</h3><button type="button" class="mn-nr-btn-sm" (click)="goTab('patients')">Directory</button></div>
            <div class="mn-nr-table-wrap">
              <table class="mn-nr-table">
                <thead><tr><th>MRN</th><th>Name</th><th>Blood</th><th>Phone</th></tr></thead>
                <tbody>
                  @for (p of overview?.assignedPatients || []; track p.id) {
                    <tr style="cursor:pointer" (click)="openPatientDetail(p)"><td><code>{{ p.mrn }}</code></td><td><strong>{{ p.fullName }}</strong></td><td>{{ p.bloodGroup || '—' }}</td><td>{{ p.phone }}</td></tr>
                  } @empty { <tr><td colspan="4" class="mn-nr-empty">No assigned patients yet.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>

          <div class="mn-nr-card">
            <div class="mn-nr-card-head"><h3>Pending Tasks</h3><button type="button" class="mn-nr-btn-sm" (click)="goTab('tasks')">Manage</button></div>
            <div class="mn-nr-table-wrap">
              <table class="mn-nr-table">
                <thead><tr><th>Task</th><th>Due</th><th>Status</th></tr></thead>
                <tbody>
                  @for (t of overview?.pendingTasks || []; track t.id) {
                    <tr><td>{{ t.title }}<small>{{ t.patientName }}</small></td><td>{{ t.dueDate }}</td><td><span [class]="statusClass(t.status)">{{ t.status }}</span></td></tr>
                  } @empty { <tr><td colspan="3" class="mn-nr-empty">No pending tasks.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>

          <div class="mn-nr-card">
            <div class="mn-nr-card-head"><h3>Recent Patient Activities</h3></div>
            <div class="mn-nr-feed">
              @for (a of (overview?.recentPatientActivities || []).slice(0, 6); track a.id) {
                <div class="mn-nr-feed-item"><strong>{{ formatAction(a.action) }}</strong><small>{{ a.actor?.fullName || a.resource }} &bull; {{ a.createdAt | date:'short' }}</small></div>
              } @empty { <div class="mn-nr-empty">No recent activity logged.</div> }
            </div>
          </div>

          <div class="mn-nr-card">
            <div class="mn-nr-card-head"><h3>Notifications</h3><button type="button" class="mn-nr-btn-sm" (click)="goTab('notifications')">Inbox</button></div>
            <div class="mn-nr-feed">
              @for (n of (overview?.notifications || []).slice(0, 6); track n.id) {
                <div class="mn-nr-feed-item" style="cursor:pointer" (click)="markNotificationRead(n)"><strong>{{ n.title }}</strong><small>{{ n.message }} &bull; {{ n.createdAt | date:'short' }}</small></div>
              } @empty { <div class="mn-nr-empty">No notifications yet.</div> }
            </div>
          </div>
        </div>
      }

      <!-- 2. MY PATIENTS -->
      @if (activeTab === 'patients') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head">
            <div><h3>My Assigned Patients ({{ filteredRows(patients).length }})</h3><p>Authorized patient directory &amp; medical history. Patient deletion is restricted.</p></div>
            <div class="mn-nr-controls"><input class="mn-nr-input" [(ngModel)]="searchTerm" (ngModelChange)="page = 1" placeholder="Search MRN, name, phone..." /></div>
          </div>
          <div class="mn-nr-table-wrap">
            <table class="mn-nr-table">
              <thead><tr><th>MRN</th><th>Patient</th><th>Phone</th><th>Blood / Allergies</th><th>Actions</th></tr></thead>
              <tbody>
                @for (p of pagedRows(patients); track p.id) {
                  <tr>
                    <td><code>{{ p.mrn }}</code></td>
                    <td><strong>{{ p.fullName }}</strong><small>{{ p.gender || '—' }}</small></td>
                    <td>{{ p.phone }}</td>
                    <td>{{ p.bloodGroup || '—' }} &bull; {{ p.allergies || 'No known allergies' }}</td>
                    <td class="mn-nr-actions-cell">
                      <button type="button" class="mn-nr-btn-sm" (click)="openPatientDetail(p)">View Details</button>
                      @if (can('addPatientVitals')) { <button type="button" class="mn-nr-btn-teal-sm" (click)="openVitalsForPatient(p.id)">+ Vitals</button> }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-nr-empty">No patients found.</td></tr> }
              </tbody>
            </table>
          </div>
          @if (filteredRows(patients).length > pageSize) {
            <div class="mn-nr-pager">
              <button type="button" class="mn-nr-btn-sm" [disabled]="page <= 1" (click)="page = page - 1">Prev</button>
              <span>Page {{ page }} of {{ totalPages(patients) }}</span>
              <button type="button" class="mn-nr-btn-sm" [disabled]="page >= totalPages(patients)" (click)="page = page + 1">Next</button>
            </div>
          }
        </div>
      }

      <!-- 3. PATIENT VITALS -->
      @if (activeTab === 'vitals') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head">
            <div><h3>Patient Vitals ({{ filteredRows(vitals).length }})</h3><p>Record BP, Temperature, Pulse, SpO2, Respiratory Rate, and Weight with audit trail.</p></div>
            <div class="mn-nr-controls">
              <input class="mn-nr-input" [(ngModel)]="searchTerm" (ngModelChange)="page = 1" placeholder="Search patient..." />
              @if (can('addPatientVitals')) { <button type="button" class="mn-nr-btn-primary" (click)="openModal('vital')">+ Record Vitals</button> }
            </div>
          </div>
          <div class="mn-nr-table-wrap">
            <table class="mn-nr-table">
              <thead><tr><th>Patient</th><th>BP / Temp</th><th>Pulse / SpO2 / RR</th><th>Weight</th><th>Recorded</th><th>Actions</th></tr></thead>
              <tbody>
                @for (v of pagedRows(vitals); track v.id) {
                  <tr>
                    <td><strong>{{ v.patientName }}</strong><small>{{ v.patientMrn }}</small></td>
                    <td>{{ v.bloodPressure }} &bull; {{ v.temperature }}</td>
                    <td>{{ v.pulseRate }} bpm &bull; {{ v.spo2 }}% &bull; {{ v.respiratoryRate }}/min</td>
                    <td>{{ v.weightKg }} kg</td>
                    <td>{{ v.recordedAt | date:'short' }}</td>
                    <td>@if (can('editNursingRecords')) { <button type="button" class="mn-nr-btn-sm" (click)="editVital(v)">Update</button> }</td>
                  </tr>
                } @empty { <tr><td colspan="6" class="mn-nr-empty">No vitals recorded yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 4. NURSING TASKS -->
      @if (activeTab === 'tasks') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head">
            <div><h3>Nursing Tasks ({{ filteredRows(tasks).length }})</h3><p>Manage assigned ward &amp; bedside care tasks.</p></div>
            <div class="mn-nr-controls">
              <input class="mn-nr-input" [(ngModel)]="searchTerm" placeholder="Search tasks..." />
              <select class="mn-nr-select" [(ngModel)]="statusFilter">
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
                <option value="Missed">Missed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              @if (can('createNursingTasks')) { <button type="button" class="mn-nr-btn-primary" (click)="openModal('task')">+ Create Task</button> }
            </div>
          </div>
          <div class="mn-nr-table-wrap">
            <table class="mn-nr-table">
              <thead><tr><th>Task</th><th>Patient</th><th>Due Date</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                @for (t of pagedRows(tasks); track t.id) {
                  <tr>
                    <td><strong>{{ t.title }}</strong><small>{{ t.category }} &bull; {{ t.notes }}</small></td>
                    <td>{{ t.patientName }}</td>
                    <td>{{ t.dueDate }}</td>
                    <td><span [class]="statusClass(t.status)">{{ t.status }}</span></td>
                    <td class="mn-nr-actions-cell">
                      @if (can('completeNursingTasks') && t.status !== 'Completed') {
                        <button type="button" class="mn-nr-btn-teal-sm" (click)="updateTaskStatus(t, 'Completed')">Complete</button>
                      }
                      @if (can('editNursingRecords') && t.status === 'Pending') {
                        <button type="button" class="mn-nr-btn-sm" (click)="updateTaskStatus(t, 'In Progress')">Start</button>
                      }
                      @if (can('editNursingRecords') && t.status !== 'On Hold' && t.status !== 'Completed') {
                        <button type="button" class="mn-nr-btn-sm" (click)="updateTaskStatus(t, 'On Hold')">Hold</button>
                      }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-nr-empty">No nursing tasks found.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 5. MEDICINE ADMINISTRATION (MAR) -->
      @if (activeTab === 'medicine-admin') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head">
            <div><h3>Medicine Administration (Doctor-Approved Rx Only)</h3><p>View finalized doctor prescriptions, record doses given, or log missed doses with reason. Nurses cannot prescribe or modify medicines.</p></div>
            <div class="mn-nr-controls">
              @if (can('recordMedicineAdmin')) { <button type="button" class="mn-nr-btn-primary" (click)="openModal('mar')">+ Record Administration</button> }
            </div>
          </div>
          <h4 style="margin:0 0 8px;">Doctor-Approved Prescriptions ({{ approvedPrescriptions.length }})</h4>
          <div class="mn-nr-table-wrap">
            <table class="mn-nr-table">
              <thead><tr><th>Rx #</th><th>Patient</th><th>Medicines</th><th>Doctor</th><th>Action</th></tr></thead>
              <tbody>
                @for (rx of approvedPrescriptions; track rx.id) {
                  <tr>
                    <td><code>{{ rx.rxNumber }}</code></td>
                    <td><strong>{{ rx.patientName }}</strong></td>
                    <td>@for (m of rx.medicines || []; track $index) { <span>{{ m.name }} ({{ m.dosage }}, {{ m.frequency }})<br /></span> }</td>
                    <td>{{ rx.doctorEmail }}</td>
                    <td>@if (can('recordMedicineAdmin')) { <button type="button" class="mn-nr-btn-teal-sm" (click)="openMarFromRx(rx)">Log Dose</button> }</td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-nr-empty">No doctor-approved prescriptions yet.</td></tr> }
              </tbody>
            </table>
          </div>
          <h4 style="margin:18px 0 8px;">Administration &amp; Missed Dose Log ({{ marLogs.length }})</h4>
          <div class="mn-nr-table-wrap">
            <table class="mn-nr-table">
              <thead><tr><th>Medicine</th><th>Patient</th><th>Time</th><th>Status</th><th>Observations / Missed Reason</th></tr></thead>
              <tbody>
                @for (log of marLogs; track log.id) {
                  <tr>
                    <td><strong>{{ log.medicineName }}</strong><small>{{ log.dosage }}</small></td>
                    <td>{{ log.patientName }}</td>
                    <td>{{ log.scheduledTime }}</td>
                    <td><span [class]="statusClass(log.status)">{{ log.status }}</span></td>
                    <td>{{ log.missedReason || log.observations || '—' }}</td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-nr-empty">No medicine administration logs recorded.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 6. OPD PATIENTS & 7. IPD / WARD PATIENTS -->
      @if (activeTab === 'opd' || activeTab === 'ipd') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head">
            <div><h3>{{ activeTab === 'opd' ? 'OPD Patients Queue' : 'IPD / Ward Patients' }}</h3><p>Monitor assigned patients and update ward nursing activities.</p></div>
          </div>
          @if (activeTab === 'opd') {
            <div class="mn-nr-table-wrap">
              <table class="mn-nr-table">
                <thead><tr><th>Token</th><th>Patient</th><th>Complaint</th><th>Slot</th><th>Status</th></tr></thead>
                <tbody>
                  @for (a of appointments; track a.id) {
                    <tr><td><code>#{{ a.tokenNumber }}</code></td><td><strong>{{ a.patient?.fullName }}</strong></td><td>{{ a.chiefComplaint || 'OPD' }}</td><td>{{ a.appointmentDate }} {{ a.timeSlot }}</td><td><span [class]="statusClass(a.status)">{{ a.status }}</span></td></tr>
                  } @empty { <tr><td colspan="5" class="mn-nr-empty">No OPD appointments found.</td></tr> }
                </tbody>
              </table>
            </div>
          } @else {
            <div class="mn-nr-table-wrap">
              <table class="mn-nr-table">
                <thead><tr><th>Admission #</th><th>Patient</th><th>Ward / Bed</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  @for (adm of admissions; track adm.id) {
                    <tr>
                      <td><code>{{ adm.admissionNumber }}</code></td>
                      <td><strong>{{ adm.patient?.fullName }}</strong></td>
                      <td>{{ adm.bed ? (adm.bed.wardName + ' / ' + adm.bed.bedNumber) : 'General Ward' }}</td>
                      <td><span [class]="statusClass(adm.status)">{{ adm.status }}</span></td>
                      <td>@if (can('editNursingRecords')) { <button type="button" class="mn-nr-btn-sm" (click)="openWardCareModal(adm)">Update Ward Care</button> }</td>
                    </tr>
                  } @empty { <tr><td colspan="5" class="mn-nr-empty">No admitted IPD patients currently.</td></tr> }
                </tbody>
              </table>
            </div>
          }
        </div>
      }

      <!-- 8. PATIENT CARE NOTES -->
      @if (activeTab === 'care-notes') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head">
            <div><h3>Patient Care Notes ({{ careNotes.length }})</h3><p>Add nursing notes, edit drafts, and finalize records (finalized notes are locked).</p></div>
            <div class="mn-nr-controls">@if (can('editNursingRecords')) { <button type="button" class="mn-nr-btn-primary" (click)="openModal('careNote')">+ Add Care Note</button> }</div>
          </div>
          <div class="mn-nr-table-wrap">
            <table class="mn-nr-table">
              <thead><tr><th>Patient</th><th>Care Note</th><th>State</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                @for (n of careNotes; track n.id) {
                  <tr>
                    <td><strong>{{ n.patientName }}</strong><small>{{ n.patientMrn }}</small></td>
                    <td>{{ n.content }}</td>
                    <td><span [class]="statusClass(n.status)">{{ n.state }}</span></td>
                    <td>{{ n.createdAt | date:'short' }}</td>
                    <td class="mn-nr-actions-cell">
                      @if (n.state !== 'FINALIZED' && can('editNursingRecords')) {
                        <button type="button" class="mn-nr-btn-sm" (click)="editCareNote(n)">Edit Draft</button>
                        <button type="button" class="mn-nr-btn-teal-sm" (click)="finalizeCareNote(n)">Finalize</button>
                      }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-nr-empty">No nursing care notes recorded.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 9. PATIENT MONITORING -->
      @if (activeTab === 'monitoring') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head">
            <div><h3>Patient Monitoring &amp; Doctor Alerts ({{ alerts.length }})</h3><p>Record bedside observations and notify the responsible doctor for abnormal findings.</p></div>
            <div class="mn-nr-controls">@if (can('addPatientVitals')) { <button type="button" class="mn-nr-btn-primary" (click)="openModal('monitoring')">+ Log Observation / Alert</button> }</div>
          </div>
          <div class="mn-nr-table-wrap">
            <table class="mn-nr-table">
              <thead><tr><th>Patient</th><th>Observation</th><th>Severity</th><th>Doctor Notified</th><th>Recorded</th></tr></thead>
              <tbody>
                @for (al of alerts; track al.id) {
                  <tr>
                    <td><strong>{{ al.patientName }}</strong></td>
                    <td>{{ al.observation }}</td>
                    <td><span [class]="al.severity === 'CRITICAL' ? 'mn-nr-status is-rejected' : (al.severity === 'WARNING' ? 'mn-nr-status is-pending' : 'mn-nr-status is-completed')">{{ al.severity }}</span></td>
                    <td>{{ al.doctorNotified ? 'Yes (Alert Sent)' : 'No' }}</td>
                    <td>{{ al.createdAt | date:'short' }}</td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-nr-empty">No monitoring alerts logged.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 10. MEDICAL RECORDS -->
      @if (activeTab === 'medical-records') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head">
            <div><h3>Authorized Medical Records &amp; Nursing Documents</h3><p>View authorized clinical records and upload nursing documents (doctor records are read-only).</p></div>
            <div class="mn-nr-controls">@if (can('uploadNursingDocuments')) { <button type="button" class="mn-nr-btn-primary" (click)="openModal('document')">+ Upload Document</button> }</div>
          </div>
          <div class="mn-nr-table-wrap">
            <table class="mn-nr-table">
              <thead><tr><th>Document Title</th><th>Patient</th><th>Type</th><th>Reference</th><th>Uploaded</th></tr></thead>
              <tbody>
                @for (d of documents; track d.id) {
                  <tr><td><strong>{{ d.title }}</strong></td><td>{{ d.patientName }}</td><td><span class="mn-nr-badge-teal">{{ d.documentType }}</span></td><td><code>{{ d.fileUrlOrRef }}</code></td><td>{{ d.createdAt | date:'short' }}</td></tr>
                } @empty { <tr><td colspan="5" class="mn-nr-empty">No nursing documents uploaded yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 11. DUTY SCHEDULE, 12. LEAVE, 13. NOTIFICATIONS, 14. REPORTS, 15. PROFILE, 16. SETTINGS -->
      @if (activeTab === 'duty-schedule') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head"><div><h3>Hospital Duty Schedule</h3><p>{{ dutySchedule?.department }} &bull; Ward: {{ dutySchedule?.wardAccess }}</p></div></div>
          <div class="mn-nr-table-wrap">
            <table class="mn-nr-table">
              <thead><tr><th>Days</th><th>Shift</th><th>Timing</th><th>Ward</th></tr></thead>
              <tbody>@for (s of dutySchedule?.shifts || []; track s.days) { <tr><td><strong>{{ s.days }}</strong></td><td>{{ s.shift }}</td><td>{{ s.timing }}</td><td>{{ s.ward }}</td></tr> }</tbody>
            </table>
          </div>
        </div>
      }

      @if (activeTab === 'leaves') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head"><div><h3>Leave Management ({{ leaves.length }})</h3></div><div class="mn-nr-controls"><button type="button" class="mn-nr-btn-primary" (click)="openModal('leave')">+ Apply Leave</button></div></div>
          <div class="mn-nr-table-wrap">
            <table class="mn-nr-table">
              <thead><tr><th>Type</th><th>Dates</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                @for (l of leaves; track l.id) {
                  <tr><td><strong>{{ l.leaveType }}</strong></td><td>{{ l.startDate }} to {{ l.endDate }}</td><td>{{ l.reason }}</td><td><span [class]="statusClass(l.status)">{{ l.status }}</span></td><td>@if (l.status === 'Pending') { <button type="button" class="mn-nr-btn-danger-sm" (click)="cancelLeave(l)">Cancel</button> }</td></tr>
                } @empty { <tr><td colspan="5" class="mn-nr-empty">No leave requests.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      @if (activeTab === 'notifications') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head"><div><h3>Notifications ({{ notifications.length }})</h3></div></div>
          <div class="mn-nr-feed">
            @for (n of notifications; track n.id) {
              <div class="mn-nr-feed-item" style="cursor:pointer" (click)="markNotificationRead(n)"><strong>{{ n.title }}</strong><small>{{ n.message }} &bull; {{ n.createdAt | date:'short' }}</small></div>
            } @empty { <div class="mn-nr-empty">No notifications found.</div> }
          </div>
        </div>
        <app-my-payslips-card />
        <app-hospital-meetings [canManage]="false" />
      }

      @if (activeTab === 'my-payroll') {
        <app-my-payslips-card />
        <app-hospital-meetings [canManage]="false" />
      }

      @if (activeTab === 'reports') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head"><div><h3>Nursing Care Reports</h3><p>{{ hospitalContext?.organizationName }}</p></div><button type="button" class="mn-nr-btn-primary" (click)="printWindow()">Print Report</button></div>
          <div class="mn-nr-kpi-grid">
            <div class="mn-nr-kpi is-blue"><span>Assigned Patients</span><strong>{{ reportData?.metrics?.assignedPatients ?? 0 }}</strong></div>
            <div class="mn-nr-kpi is-teal"><span>Vitals Recorded</span><strong>{{ reportData?.metrics?.vitalsRecorded ?? 0 }}</strong></div>
            <div class="mn-nr-kpi is-green"><span>Tasks Completed</span><strong>{{ reportData?.metrics?.tasksCompleted ?? 0 }}</strong></div>
            <div class="mn-nr-kpi is-teal"><span>Doses Administered</span><strong>{{ reportData?.metrics?.medicineAdministered ?? 0 }}</strong></div>
            <div class="mn-nr-kpi is-amber"><span>Missed Doses</span><strong>{{ reportData?.metrics?.missedDoses ?? 0 }}</strong></div>
            <div class="mn-nr-kpi is-indigo"><span>Monitoring Alerts</span><strong>{{ reportData?.metrics?.monitoringAlerts ?? 0 }}</strong></div>
          </div>
        </div>
      }

      @if (activeTab === 'profile' || activeTab === 'settings') {
        <div class="mn-nr-card">
          <div class="mn-nr-card-head"><div><h3>{{ activeTab === 'profile' ? 'Nurse Profile' : 'Nursing Permissions & Settings' }}</h3><p>Verified account details assigned by Hospital Admin.</p></div></div>
          @if (activeTab === 'profile') {
            <div class="mn-nr-form" style="margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--mn-border-color,#e2e8f0);">
              <div class="mn-nr-field"><label>Full Name</label><input class="mn-nr-input" [ngModel]="profileForm.fullName" name="nrFull" readonly disabled /></div>
              <div class="mn-nr-field"><label>Email</label><input class="mn-nr-input" [ngModel]="profileForm.email" name="nrEmail" readonly disabled /></div>
              <div class="mn-nr-field"><label>Phone</label><input class="mn-nr-input" [ngModel]="profileForm.phone || '—'" name="nrPhone" readonly disabled /></div>
              <div class="mn-nr-field"><label>Assigned Role</label><input class="mn-nr-input" [ngModel]="profileForm.roleName" name="nrRole" readonly disabled /></div>
              <div class="mn-nr-field"><label>Hospital &amp; Branch</label><input class="mn-nr-input" [ngModel]="profileForm.hospitalName + ' • ' + profileForm.branchName" name="nrHosp" readonly disabled /></div>
              <div class="mn-nr-field"><label>Department</label><input class="mn-nr-input" [ngModel]="profileForm.departmentName" name="nrDept" readonly disabled /></div>
            </div>
          }
          <form class="mn-nr-form" (ngSubmit)="saveProfile()">
            <div class="mn-nr-field"><label>Designation</label><input class="mn-nr-input" [(ngModel)]="profileForm.designation" name="nrDesig" /></div>
            <div class="mn-nr-field"><label>Ward Access</label><input class="mn-nr-input" [(ngModel)]="profileForm.wardAccess" name="nrWard" /></div>
            <div class="mn-nr-field"><label>Registration No</label><input class="mn-nr-input" [(ngModel)]="profileForm.registrationNo" name="nrReg" /></div>
            <div class="mn-nr-field"><label>Shift Timings</label><input class="mn-nr-input" [(ngModel)]="profileForm.shiftTimings" name="nrShift" /></div>
            <div class="mn-nr-form-actions"><button type="submit" class="mn-nr-btn-primary" [disabled]="saving">Save Profile</button></div>
          </form>
          <h4 style="margin:18px 0 8px;">Hospital Restrictions (Enforced Server-Side)</h4>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span class="mn-nr-status is-rejected">Independent Diagnosis: Disabled</span>
            <span class="mn-nr-status is-rejected">Prescription Approval: Disabled</span>
            <span class="mn-nr-status is-rejected">Patient Deletion: Disabled</span>
            <span class="mn-nr-status is-rejected">Edit Finalized Doctor Records: Disabled</span>
          </div>
        </div>
        @if (activeTab === 'profile') {
          <app-my-payslips-card />
        }
      }

      <!-- MODALS -->
      @if (activeModal) {
        <div class="mn-nr-modal-backdrop" (click)="closeModal()">
          <div class="mn-nr-modal-card" (click)="$event.stopPropagation()">
            <div class="mn-nr-card-head"><h3>{{ modalTitle() }}</h3><button type="button" class="mn-nr-btn-sm" (click)="closeModal()">Close</button></div>

            @if (activeModal === 'vital') {
              <form class="mn-nr-form" (ngSubmit)="saveVital()">
                @if (!editingId) { <div class="mn-nr-field"><label>Patient *</label><select class="mn-nr-select" [(ngModel)]="vitalForm.patientId" name="vPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div> }
                <div class="mn-nr-field"><label>Blood Pressure *</label><input class="mn-nr-input" [(ngModel)]="vitalForm.bloodPressure" name="vBp" placeholder="120/80" required /></div>
                <div class="mn-nr-field"><label>Temperature *</label><input class="mn-nr-input" [(ngModel)]="vitalForm.temperature" name="vTemp" placeholder="98.6 F" required /></div>
                <div class="mn-nr-field"><label>Pulse Rate (bpm) *</label><input class="mn-nr-input" type="number" [(ngModel)]="vitalForm.pulseRate" name="vPulse" required /></div>
                <div class="mn-nr-field"><label>SpO2 (%) *</label><input class="mn-nr-input" type="number" [(ngModel)]="vitalForm.spo2" name="vSpo2" required /></div>
                <div class="mn-nr-field"><label>Respiratory Rate *</label><input class="mn-nr-input" type="number" [(ngModel)]="vitalForm.respiratoryRate" name="vRr" required /></div>
                <div class="mn-nr-field"><label>Weight (kg) *</label><input class="mn-nr-input" type="number" [(ngModel)]="vitalForm.weightKg" name="vWt" required /></div>
                <div class="mn-nr-field" style="grid-column:1/-1"><label>Notes</label><input class="mn-nr-input" [(ngModel)]="vitalForm.notes" name="vNotes" /></div>
                <div class="mn-nr-form-actions"><button type="button" class="mn-nr-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-nr-btn-primary" [disabled]="saving">Save Vitals</button></div>
              </form>
            }

            @if (activeModal === 'task') {
              <form class="mn-nr-form" (ngSubmit)="saveTask()">
                <div class="mn-nr-field"><label>Patient *</label><select class="mn-nr-select" [(ngModel)]="taskForm.patientId" name="tPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-nr-field"><label>Task Title *</label><input class="mn-nr-input" [(ngModel)]="taskForm.title" name="tTitle" required /></div>
                <div class="mn-nr-field"><label>Category</label><input class="mn-nr-input" [(ngModel)]="taskForm.category" name="tCat" /></div>
                <div class="mn-nr-field"><label>Due Date</label><input class="mn-nr-input" type="date" [(ngModel)]="taskForm.dueDate" name="tDue" /></div>
                <div class="mn-nr-form-actions"><button type="button" class="mn-nr-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-nr-btn-primary" [disabled]="saving">Save Task</button></div>
              </form>
            }

            @if (activeModal === 'mar') {
              <form class="mn-nr-form" (ngSubmit)="saveMar()">
                <div class="mn-nr-field"><label>Patient *</label><select class="mn-nr-select" [(ngModel)]="marForm.patientId" name="mPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-nr-field"><label>Prescribed Medicine *</label><input class="mn-nr-input" [(ngModel)]="marForm.medicineName" name="mName" required /></div>
                <div class="mn-nr-field"><label>Dosage</label><input class="mn-nr-input" [(ngModel)]="marForm.dosage" name="mDose" /></div>
                <div class="mn-nr-field"><label>Status *</label><select class="mn-nr-select" [(ngModel)]="marForm.status" name="mStat"><option value="Completed">Administered (Completed)</option><option value="Missed">Missed Dose</option><option value="On Hold">On Hold</option></select></div>
                @if (marForm.status === 'Missed') {
                  <div class="mn-nr-field" style="grid-column:1/-1"><label>Missed Dose Reason *</label><input class="mn-nr-input" [(ngModel)]="marForm.missedReason" name="mMiss" required /></div>
                }
                <div class="mn-nr-field" style="grid-column:1/-1"><label>Observations</label><input class="mn-nr-input" [(ngModel)]="marForm.observations" name="mObs" /></div>
                <div class="mn-nr-form-actions"><button type="button" class="mn-nr-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-nr-btn-primary" [disabled]="saving">Save MAR Entry</button></div>
              </form>
            }

            @if (activeModal === 'wardCare') {
              <form class="mn-nr-form" (ngSubmit)="saveWardCare()">
                <div class="mn-nr-field"><label>Ward Info</label><input class="mn-nr-input" [(ngModel)]="wardForm.wardInfo" name="wInfo" /></div>
                <div class="mn-nr-field"><label>Nursing Care Activity *</label><input class="mn-nr-input" [(ngModel)]="wardForm.careActivity" name="wAct" required /></div>
                <div class="mn-nr-form-actions"><button type="button" class="mn-nr-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-nr-btn-primary" [disabled]="saving">Update Ward Care</button></div>
              </form>
            }

            @if (activeModal === 'careNote') {
              <form class="mn-nr-form" (ngSubmit)="saveCareNote()">
                @if (!editingId) { <div class="mn-nr-field"><label>Patient *</label><select class="mn-nr-select" [(ngModel)]="noteForm.patientId" name="cnPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div> }
                <div class="mn-nr-field"><label>State</label><select class="mn-nr-select" [(ngModel)]="noteForm.state" name="cnState"><option value="DRAFT">Draft</option><option value="FINALIZED">Finalize</option></select></div>
                <div class="mn-nr-field" style="grid-column:1/-1"><label>Nursing Note *</label><input class="mn-nr-input" [(ngModel)]="noteForm.content" name="cnTxt" required /></div>
                <div class="mn-nr-form-actions"><button type="button" class="mn-nr-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-nr-btn-primary" [disabled]="saving">Save Note</button></div>
              </form>
            }

            @if (activeModal === 'monitoring') {
              <form class="mn-nr-form" (ngSubmit)="saveMonitoring()">
                <div class="mn-nr-field"><label>Patient *</label><select class="mn-nr-select" [(ngModel)]="monForm.patientId" name="mnPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-nr-field"><label>Severity</label><select class="mn-nr-select" [(ngModel)]="monForm.severity" name="mnSev"><option value="NORMAL">Normal</option><option value="WARNING">Warning</option><option value="CRITICAL">Critical</option></select></div>
                <div class="mn-nr-field" style="grid-column:1/-1"><label>Observation *</label><input class="mn-nr-input" [(ngModel)]="monForm.observation" name="mnObs" required /></div>
                <div class="mn-nr-field" style="grid-column:1/-1"><label><input type="checkbox" [(ngModel)]="monForm.notifyDoctor" name="mnDoc" /> Notify Responsible Doctor</label></div>
                <div class="mn-nr-form-actions"><button type="button" class="mn-nr-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-nr-btn-primary" [disabled]="saving">Save Observation</button></div>
              </form>
            }

            @if (activeModal === 'document') {
              <form class="mn-nr-form" (ngSubmit)="saveDocument()">
                <div class="mn-nr-field"><label>Patient *</label><select class="mn-nr-select" [(ngModel)]="docForm.patientId" name="ndPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-nr-field"><label>Title *</label><input class="mn-nr-input" [(ngModel)]="docForm.title" name="ndTitle" required /></div>
                <div class="mn-nr-field"><label>Type</label><input class="mn-nr-input" [(ngModel)]="docForm.documentType" name="ndType" /></div>
                <div class="mn-nr-field"><label>File Ref / URL *</label><input class="mn-nr-input" [(ngModel)]="docForm.fileUrlOrRef" name="ndRef" required /></div>
                <div class="mn-nr-form-actions"><button type="button" class="mn-nr-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-nr-btn-primary" [disabled]="saving">Upload Document</button></div>
              </form>
            }

            @if (activeModal === 'leave') {
              <form class="mn-nr-form" (ngSubmit)="saveLeave()">
                <div class="mn-nr-field"><label>Leave Type</label><select class="mn-nr-select" [(ngModel)]="leaveForm.leaveType" name="nlType"><option value="Casual Leave">Casual Leave</option><option value="Medical Leave">Medical Leave</option><option value="Earned Leave">Earned Leave</option></select></div>
                <div class="mn-nr-field"><label>Start Date *</label><input class="mn-nr-input" type="date" [(ngModel)]="leaveForm.startDate" name="nlStart" required /></div>
                <div class="mn-nr-field"><label>End Date *</label><input class="mn-nr-input" type="date" [(ngModel)]="leaveForm.endDate" name="nlEnd" required /></div>
                <div class="mn-nr-field" style="grid-column:1/-1"><label>Reason *</label><input class="mn-nr-input" [(ngModel)]="leaveForm.reason" name="nlReason" required /></div>
                <div class="mn-nr-form-actions"><button type="button" class="mn-nr-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-nr-btn-primary" [disabled]="saving">Submit Leave</button></div>
              </form>
            }

            @if (activeModal === 'patientDetail' && selectedPatientDetail) {
              <div>
                <p><strong>{{ selectedPatientDetail.patient?.fullName }}</strong> ({{ selectedPatientDetail.patient?.mrn }}) &bull; {{ selectedPatientDetail.patient?.phone }}</p>
                <p>Vitals Logged: {{ selectedPatientDetail.vitals?.length || 0 }} &bull; Care Notes: {{ selectedPatientDetail.careNotes?.length || 0 }} &bull; Approved Rx: {{ selectedPatientDetail.prescriptions?.length || 0 }}</p>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: var(--mn-font-sans, inherit); }
    .mn-nr-wrap { display: flex; flex-direction: column; gap: 18px; }
    .mn-nr-context-bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #cbd5e1); border-left: 4px solid #0284c7; border-radius: 14px; padding: 14px 18px; box-shadow: var(--mn-shadow-card, 0 2px 8px rgba(15,23,42,.04)); }
    .mn-nr-context-left { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .mn-nr-context-left strong { display: block; font-size: 15px; color: var(--mn-text-heading, #0f172a); }
    .mn-nr-context-left small { font-size: 12px; color: var(--mn-text-muted, #64748b); }
    .mn-nr-context-right { display: flex; align-items: center; gap: 10px; }
    .mn-nr-switch-label { font-size: 12px; font-weight: 700; color: var(--mn-text-muted, #475569); }
    .mn-nr-badge-teal { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(13,148,136,.14); color: #0d9488; font-size: 11.5px; font-weight: 700; }
    .mn-nr-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(195px, 1fr)); gap: 14px; }
    .mn-nr-kpi { background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #e2e8f0); border-top: 3px solid #0284c7; border-radius: 14px; padding: 16px 18px; display: flex; flex-direction: column; gap: 5px; cursor: pointer; box-shadow: var(--mn-shadow-card, 0 2px 8px rgba(15,23,42,.04)); transition: transform .16s ease, box-shadow .16s ease; }
    .mn-nr-kpi:hover { transform: translateY(-2px); box-shadow: 0 10px 22px rgba(2,132,199,.12); }
    .mn-nr-kpi.is-teal { border-top-color: #0d9488; } .mn-nr-kpi.is-amber { border-top-color: #f59e0b; } .mn-nr-kpi.is-green { border-top-color: #10b981; } .mn-nr-kpi.is-indigo { border-top-color: #4f46e5; }
    .mn-nr-kpi span { font-size: 12px; font-weight: 600; color: var(--mn-text-muted, #64748b); }
    .mn-nr-kpi strong { font-size: 25px; font-weight: 800; color: var(--mn-text-heading, #0f172a); line-height: 1.15; }
    .mn-nr-kpi small { font-size: 11.5px; color: var(--mn-text-muted, #64748b); }
    .mn-nr-overview-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 16px; }
    .mn-nr-card { background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #e2e8f0); border-radius: 16px; padding: 20px; box-shadow: var(--mn-shadow-card, 0 2px 10px rgba(15,23,42,.04)); }
    .mn-nr-card-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
    .mn-nr-card-head h3 { margin: 0 0 3px; font-size: 17px; font-weight: 700; color: var(--mn-text-heading, #0f172a); }
    .mn-nr-card-head p { margin: 0; font-size: 12.5px; color: var(--mn-text-muted, #64748b); }
    .mn-nr-controls { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .mn-nr-input, .mn-nr-select { height: 36px; padding: 0 11px; border-radius: 9px; border: 1px solid var(--mn-border-color, #cbd5e1); background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-body, #0f172a); font-size: 13px; }
    .mn-nr-table-wrap { width: 100%; overflow-x: auto; border-radius: 10px; border: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-nr-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .mn-nr-table th { text-align: left; padding: 10px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-muted, #64748b); border-bottom: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-nr-table td { padding: 11px 12px; border-bottom: 1px solid var(--mn-border-color, #f1f5f9); color: var(--mn-text-body, #334155); }
    .mn-nr-table tbody tr:hover { background: rgba(2,132,199,.04); }
    .mn-nr-table td small { display: block; font-size: 11.5px; color: var(--mn-text-muted, #64748b); margin-top: 2px; }
    .mn-nr-actions-cell { white-space: nowrap; display: flex; gap: 5px; flex-wrap: wrap; }
    .mn-nr-btn-primary { height: 36px; padding: 0 14px; border-radius: 9px; border: none; background: linear-gradient(135deg, #0284c7, #0d9488); color: #ffffff; font-size: 12.5px; font-weight: 600; cursor: pointer; }
    .mn-nr-btn-sm { height: 30px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--mn-border-color, #cbd5e1); background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-body, #0f172a); font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-nr-btn-teal-sm { height: 30px; padding: 0 10px; border-radius: 8px; border: none; background: #0d9488; color: #ffffff; font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-nr-btn-danger-sm { height: 30px; padding: 0 10px; border-radius: 8px; border: 1px solid rgba(239,68,68,.35); background: rgba(239,68,68,.12); color: #ef4444; font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-nr-status { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; background: var(--mn-surface-muted, #e2e8f0); color: var(--mn-text-body, #334155); }
    .mn-nr-status.is-pending { background: rgba(245,158,11,.15); color: #d97706; }
    .mn-nr-status.is-completed { background: rgba(16,185,129,.15); color: #10b981; }
    .mn-nr-status.is-rejected { background: rgba(239,68,68,.14); color: #ef4444; }
    .mn-nr-status.is-progress { background: rgba(2,132,199,.15); color: #0284c7; }
    .mn-nr-empty { text-align: center; padding: 22px; color: var(--mn-text-muted, #64748b); font-size: 13px; }
    .mn-nr-feed { display: flex; flex-direction: column; gap: 10px; }
    .mn-nr-feed-item { padding: 10px 12px; border-radius: 10px; background: var(--mn-surface-muted, #f8fafc); border: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-nr-feed-item strong { display: block; font-size: 13px; color: var(--mn-text-heading, #0f172a); } .mn-nr-feed-item small { font-size: 12px; color: var(--mn-text-muted, #64748b); }
    .mn-nr-pager { display: flex; justify-content: flex-end; align-items: center; gap: 10px; margin-top: 12px; font-size: 12.5px; color: var(--mn-text-muted, #64748b); }
    .mn-nr-modal-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,.58); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1200; }
    .mn-nr-modal-card { width: min(720px, 100%); max-height: 90vh; overflow-y: auto; background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #cbd5e1); border-radius: 16px; padding: 22px; box-shadow: 0 24px 60px rgba(15,23,42,.25); color: var(--mn-text-body, #0f172a); }
    .mn-nr-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .mn-nr-field { display: flex; flex-direction: column; gap: 5px; }
    .mn-nr-field label { font-size: 11.5px; font-weight: 700; color: var(--mn-text-muted, #475569); }
    .mn-nr-form-actions { grid-column: 1 / -1; display: flex; justify-content: flex-end; gap: 8px; padding-top: 8px; border-top: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-nr-spinner { width: 16px; height: 16px; border: 2px solid rgba(2,132,199,.25); border-top-color: #0284c7; border-radius: 50%; display: inline-block; animation: mnNrSpin .7s linear infinite; }
    .mn-nr-loading-bar { width: 100%; height: 4px; border-radius: 999px; background: rgba(2,132,199,.15); overflow: hidden; }
    .mn-nr-loading-bar span { display: block; width: 40%; height: 100%; background: linear-gradient(90deg, #0284c7, #0d9488); border-radius: 999px; animation: mnNrSlide 1.1s ease-in-out infinite; }
    @keyframes mnNrSlide { 0% { transform: translateX(-100%); } 100% { transform: translateX(350%); } }
    @keyframes mnNrSpin { to { transform: rotate(360deg); } }
    @media (max-width: 720px) { .mn-nr-overview-grid { grid-template-columns: 1fr; } }
  `],
})
export class NurseWorkspaceComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);

  private hasInit = false;
  @Input() set initialTab(tab: NurseTab | undefined) {
    if (tab && tab !== this.activeTab) {
      this.activeTab = tab;
      if (this.hasInit) this.loadTab(tab);
    }
  }

  activeTab: NurseTab = 'overview';
  loading = false;
  saving = false;
  switchingHospital = false;
  searchTerm = '';
  statusFilter = '';
  page = 1;
  pageSize = 15;

  hospitals: any[] = [];
  selectedHospitalId = '';
  hospitalContext: any = null;
  overview: any = null;
  patients: any[] = [];
  vitals: any[] = [];
  tasks: any[] = [];
  approvedPrescriptions: any[] = [];
  marLogs: any[] = [];
  appointments: any[] = [];
  admissions: any[] = [];
  careNotes: any[] = [];
  alerts: any[] = [];
  documents: any[] = [];
  dutySchedule: any = null;
  leaves: any[] = [];
  notifications: any[] = [];
  reportData: any = null;

  activeModal: string | null = null;
  editingId: string | null = null;
  selectedPatientDetail: any = null;
  selectedAdmissionId = '';

  vitalForm = { patientId: '', bloodPressure: '120/80', temperature: '98.6 F', pulseRate: 76, spo2: 98, respiratoryRate: 16, weightKg: 65, notes: '' };
  taskForm = { patientId: '', title: '', category: 'Ward Care', dueDate: new Date().toISOString().slice(0, 10) };
  marForm = { patientId: '', prescriptionId: '', medicineName: '', dosage: '', status: 'Completed', missedReason: '', observations: '' };
  wardForm = { wardInfo: '', careActivity: '' };
  noteForm = { patientId: '', content: '', state: 'DRAFT' };
  monForm = { patientId: '', observation: '', severity: 'WARNING', notifyDoctor: true };
  docForm = { patientId: '', title: '', documentType: 'Nursing Chart', fileUrlOrRef: '' };
  leaveForm = { leaveType: 'Casual Leave', startDate: '', endDate: '', reason: '' };
  profileForm: any = { fullName: '', email: '', phone: '', roleName: 'Nurse', hospitalName: '', branchName: '', departmentName: '', designation: '', wardAccess: '', registrationNo: '', shiftTimings: '' };

  ngOnInit(): void {
    this.hasInit = true;
    this.selectedHospitalId = this.auth.currentUser()?.organizationId || '';
    this.loadHospitals();
    this.loadTab(this.activeTab);
  }

  can(key: string): boolean {
    const perms = this.hospitalContext?.permissions;
    return !perms || !!perms[key];
  }

  goTab(tab: NurseTab): void {
    const role = this.auth.currentUser()?.role || 'employee';
    void this.router.navigateByUrl(tab === 'overview' ? `/${role}/dashboard` : `/${role}/nurse/${tab}`);
  }

  loadHospitals(): void {
    this.http.get<any[]>(API_ENDPOINTS.nurse.hospitals).subscribe({
      next: (r) => {
        this.hospitals = r || [];
        const cur = this.hospitals.find((h) => h.isCurrent);
        if (cur) this.selectedHospitalId = cur.organizationId;
        this.cdr.markForCheck();
      },
    });
  }

  switchHospital(organizationId: string): void {
    if (!organizationId || organizationId === this.auth.currentUser()?.organizationId) return;
    this.switchingHospital = true;
    this.http.post<any>(API_ENDPOINTS.nurse.switchHospital, { organizationId }).pipe(finalize(() => { this.switchingHospital = false; this.cdr.markForCheck(); })).subscribe({
      next: (res) => {
        this.auth.applySwitchedSession(res);
        this.selectedHospitalId = organizationId;
        this.toast.success(`Switched hospital to ${res?.user?.organization?.name || 'selected hospital'}.`);
        this.loadHospitals();
        this.loadTab(this.activeTab);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to switch hospital.'),
    });
  }

  loadTab(tab: NurseTab): void {
    this.loading = true;
    const done = () => { this.loading = false; this.cdr.markForCheck(); };
    const fail = (err: any) => this.toast.error(err?.error?.message || 'Failed to load data.');
    if (!this.hospitalContext || tab === 'overview') {
      this.http.get<any>(API_ENDPOINTS.nurse.overview).pipe(finalize(done)).subscribe({
        next: (d) => { this.overview = d; this.hospitalContext = d?.hospitalContext || this.hospitalContext; this.cdr.markForCheck(); },
        error: fail,
      });
      if (tab === 'overview') return;
    }

    switch (tab) {
      case 'patients': this.http.get<any[]>(API_ENDPOINTS.healthcare.patients).pipe(finalize(done)).subscribe({ next: (r) => (this.patients = r || []), error: fail }); break;
      case 'vitals': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.nurse.vitals).pipe(finalize(done)).subscribe({ next: (r) => (this.vitals = r || []), error: fail }); break;
      case 'tasks': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.nurse.tasks).pipe(finalize(done)).subscribe({ next: (r) => (this.tasks = r || []), error: fail }); break;
      case 'medicine-admin': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.nurse.prescriptions).subscribe({ next: (r) => { this.approvedPrescriptions = r || []; this.cdr.markForCheck(); }, error: fail }); this.http.get<any[]>(API_ENDPOINTS.nurse.medicineAdmin).pipe(finalize(done)).subscribe({ next: (r) => (this.marLogs = r || []), error: fail }); break;
      case 'opd': this.http.get<any[]>(API_ENDPOINTS.healthcare.appointments).pipe(finalize(done)).subscribe({ next: (r) => (this.appointments = r || []), error: fail }); break;
      case 'ipd': this.http.get<any[]>(API_ENDPOINTS.healthcare.admissions).pipe(finalize(done)).subscribe({ next: (r) => (this.admissions = r || []), error: fail }); break;
      case 'care-notes': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.nurse.careNotes).pipe(finalize(done)).subscribe({ next: (r) => (this.careNotes = r || []), error: fail }); break;
      case 'monitoring': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.nurse.monitoring).pipe(finalize(done)).subscribe({ next: (r) => (this.alerts = r || []), error: fail }); break;
      case 'medical-records': this.ensurePatients(); this.http.get<any>(API_ENDPOINTS.nurse.medicalRecords).pipe(finalize(done)).subscribe({ next: (r) => (this.documents = r?.documents || []), error: fail }); break;
      case 'duty-schedule': this.http.get<any>(API_ENDPOINTS.nurse.dutySchedule).pipe(finalize(done)).subscribe({ next: (r) => (this.dutySchedule = r), error: fail }); break;
      case 'leaves': this.http.get<any[]>(API_ENDPOINTS.nurse.leaves).pipe(finalize(done)).subscribe({ next: (r) => (this.leaves = r || []), error: fail }); break;
      case 'notifications': this.http.get<any[]>(API_ENDPOINTS.notifications).pipe(finalize(done)).subscribe({ next: (r) => (this.notifications = r || []), error: fail }); break;
      case 'reports': this.http.get<any>(API_ENDPOINTS.nurse.reports).pipe(finalize(done)).subscribe({ next: (r) => (this.reportData = r), error: fail }); break;
      case 'profile':
      case 'settings': this.http.get<any>(API_ENDPOINTS.nurse.profile).pipe(finalize(done)).subscribe({ next: (r) => { if (r) this.profileForm = { ...this.profileForm, ...r }; }, error: fail }); break;
      default: done();
    }
  }

  private ensurePatients(): void {
    if (this.patients.length) return;
    this.http.get<any[]>(API_ENDPOINTS.healthcare.patients).subscribe({
      next: (r) => {
        this.patients = r || [];
        const id = this.patients[0]?.id || '';
        if (id) {
          this.vitalForm.patientId ||= id;
          this.taskForm.patientId ||= id;
          this.marForm.patientId ||= id;
          this.noteForm.patientId ||= id;
          this.monForm.patientId ||= id;
          this.docForm.patientId ||= id;
        }
        this.cdr.markForCheck();
      },
    });
  }

  filteredRows(rows: any[]): any[] {
    const q = this.searchTerm.trim().toLowerCase();
    return (rows || []).filter((r) => {
      if (this.statusFilter && String(r.status || '').toLowerCase() !== this.statusFilter.toLowerCase()) return false;
      return !q || JSON.stringify(r).toLowerCase().includes(q);
    });
  }

  pagedRows(rows: any[]): any[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredRows(rows).slice(start, start + this.pageSize);
  }

  totalPages(rows: any[]): number {
    return Math.max(1, Math.ceil(this.filteredRows(rows).length / this.pageSize));
  }

  statusClass(s: string): string {
    const l = (s || '').toLowerCase();
    if (l.includes('complete') || l.includes('final')) return 'mn-nr-status is-completed';
    if (l.includes('miss') || l.includes('cancel') || l.includes('reject')) return 'mn-nr-status is-rejected';
    if (l.includes('progress')) return 'mn-nr-status is-progress';
    return 'mn-nr-status is-pending';
  }

  formatAction(a: string): string {
    return (a || '').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }

  modalTitle(): string {
    const map: Record<string, string> = {
      vital: this.editingId ? 'Update Patient Vitals' : 'Record Patient Vitals',
      task: 'Create Nursing Task',
      mar: 'Record Medicine Administration',
      wardCare: 'Update Ward Nursing Info',
      careNote: this.editingId ? 'Edit Draft Care Note' : 'Add Patient Care Note',
      monitoring: 'Log Patient Observation',
      document: 'Upload Nursing Document',
      leave: 'Apply for Leave',
      patientDetail: 'Patient Nursing Summary',
    };
    return map[this.activeModal || ''] || 'Details';
  }

  openModal(name: string): void { this.editingId = null; this.ensurePatients(); this.activeModal = name; }
  closeModal(): void { this.activeModal = null; this.editingId = null; }

  openPatientDetail(p: any): void {
    this.http.get<any>(API_ENDPOINTS.nurse.patientDetail(p.id)).subscribe({
      next: (d) => { this.selectedPatientDetail = d; this.activeModal = 'patientDetail'; this.cdr.markForCheck(); },
    });
  }

  openVitalsForPatient(patientId: string): void { this.vitalForm.patientId = patientId; this.activeModal = 'vital'; }
  editVital(v: any): void { this.editingId = v.id; this.vitalForm = { ...this.vitalForm, ...v }; this.activeModal = 'vital'; }

  saveVital(): void {
    const req$ = this.editingId ? this.http.patch(API_ENDPOINTS.nurse.vital(this.editingId), this.vitalForm) : this.http.post(API_ENDPOINTS.nurse.vitals, this.vitalForm);
    this.runSave(req$, 'Vitals saved.', 'vitals');
  }

  saveTask(): void { this.runSave(this.http.post(API_ENDPOINTS.nurse.tasks, this.taskForm), 'Nursing task created.', 'tasks'); }
  updateTaskStatus(t: any, status: string): void { this.runSave(this.http.patch(API_ENDPOINTS.nurse.task(t.id), { status }), `Task marked ${status}.`, 'tasks'); }

  openMarFromRx(rx: any): void {
    const med = (rx.medicines || [])[0];
    this.marForm = { patientId: rx.patientId, prescriptionId: rx.id, medicineName: med?.name || '', dosage: med?.dosage || '', status: 'Completed', missedReason: '', observations: '' };
    this.activeModal = 'mar';
  }

  saveMar(): void { this.runSave(this.http.post(API_ENDPOINTS.nurse.medicineAdmin, this.marForm), 'Medicine administration logged.', 'medicine-admin'); }
  openWardCareModal(adm: any): void { this.selectedAdmissionId = adm.id; this.wardForm = { wardInfo: adm.bed?.wardName || '', careActivity: '' }; this.activeModal = 'wardCare'; }
  saveWardCare(): void { this.runSave(this.http.post(API_ENDPOINTS.nurse.wardCare(this.selectedAdmissionId), this.wardForm), 'Ward nursing care updated.', 'ipd'); }

  editCareNote(n: any): void { this.editingId = n.id; this.noteForm = { patientId: n.patientId, content: n.content, state: n.state }; this.activeModal = 'careNote'; }
  saveCareNote(): void {
    const req$ = this.editingId ? this.http.patch(API_ENDPOINTS.nurse.careNote(this.editingId), this.noteForm) : this.http.post(API_ENDPOINTS.nurse.careNotes, this.noteForm);
    this.runSave(req$, 'Care note saved.', 'care-notes');
  }

  finalizeCareNote(n: any): void { this.runSave(this.http.patch(API_ENDPOINTS.nurse.careNote(n.id), { state: 'FINALIZED' }), 'Care note finalized.', 'care-notes'); }
  saveMonitoring(): void { this.runSave(this.http.post(API_ENDPOINTS.nurse.monitoring, this.monForm), 'Observation logged.', 'monitoring'); }
  saveDocument(): void { this.runSave(this.http.post(API_ENDPOINTS.nurse.documents, this.docForm), 'Document uploaded.', 'medical-records'); }
  saveLeave(): void { this.runSave(this.http.post(API_ENDPOINTS.nurse.leaves, this.leaveForm), 'Leave submitted.', 'leaves'); }

  cancelLeave(l: any): void {
    if (!window.confirm('Cancel this pending leave request?')) return;
    this.runSave(this.http.patch(API_ENDPOINTS.nurse.cancelLeave(l.id), {}), 'Leave cancelled.', 'leaves');
  }

  markNotificationRead(n: any): void {
    if (n.isRead) return;
    n.isRead = true;
    this.http.patch(`${API_ENDPOINTS.notifications}/${n.id}/read`, {}).subscribe();
  }

  saveProfile(): void { this.runSave(this.http.patch(API_ENDPOINTS.nurse.profile, this.profileForm), 'Profile updated.', 'profile'); }
  printWindow(): void { window.print(); }

  private runSave(obs: any, msg: string, reloadTab: NurseTab): void {
    if (this.saving) return;
    this.saving = true;
    obs.pipe(finalize(() => { this.saving = false; this.cdr.markForCheck(); })).subscribe({
      next: () => { this.closeModal(); this.toast.success(msg); this.loadTab(reloadTab); },
      error: (err: any) => this.toast.error(err?.error?.message || 'Action failed.'),
    });
  }
}
