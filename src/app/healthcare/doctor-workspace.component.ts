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

export type DoctorTab =
  | 'overview'
  | 'hospitals'
  | 'patients'
  | 'appointments'
  | 'opd'
  | 'ipd'
  | 'consultations'
  | 'prescriptions'
  | 'medical-records'
  | 'lab-reports'
  | 'referrals'
  | 'follow-ups'
  | 'duty-schedule'
  | 'leaves'
  | 'notifications'
  | 'my-payroll'
  | 'reports'
  | 'profile'
  | 'settings';

@Component({
  selector: 'app-doctor-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule, MyPayslipsCardComponent, HospitalMeetingsComponent],
  template: `
    <div class="mn-doc-wrap">
      <!-- Multi-Hospital Context & Switcher Bar -->
      <div class="mn-doc-context-bar">
        <div class="mn-doc-context-left">
          <span class="mn-doc-badge-teal">{{ hospitalContext?.subType || 'Hospital' }}</span>
          <div>
            <strong>{{ hospitalContext?.organizationName || auth.currentUser()?.organizationName }}</strong>
            <small>
              {{ hospitalContext?.designation || 'Consultant Doctor' }}
              &bull; Dept: {{ hospitalContext?.departmentName || 'General Medicine' }}
              &bull; OPD: {{ hospitalContext?.opdTimings || '09:00 AM - 02:00 PM' }}
            </small>
          </div>
        </div>
        <div class="mn-doc-context-right">
          @if (hospitals.length > 0) {
            <label class="mn-doc-switch-label" for="doc-hosp-switch">Hospital:</label>
            <select
              id="doc-hosp-switch"
              class="mn-doc-select"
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
            <span class="mn-doc-spinner" aria-label="Loading"></span>
          }
        </div>
      </div>

      @if (loading) {
        <div class="mn-doc-loading-bar" aria-label="Loading"><span></span></div>
      }

      <!-- 1. DOCTOR DASHBOARD OVERVIEW -->
      @if (activeTab === 'overview') {
        <div class="mn-doc-kpi-grid">
          <div class="mn-doc-kpi is-blue" (click)="goTab('patients')"><span>Total Patients</span><strong>{{ overview?.summary?.totalPatients ?? 0 }}</strong><small>Hospital directory</small></div>
          <div class="mn-doc-kpi is-teal" (click)="goTab('appointments')"><span>Today's Appointments</span><strong>{{ overview?.summary?.todayAppointments ?? 0 }}</strong><small>Scheduled today</small></div>
          <div class="mn-doc-kpi is-amber" (click)="goTab('appointments')"><span>Pending Appointments</span><strong>{{ overview?.summary?.pendingAppointments ?? 0 }}</strong><small>Awaiting action</small></div>
          <div class="mn-doc-kpi is-green" (click)="goTab('appointments')"><span>Completed Appointments</span><strong>{{ overview?.summary?.completedAppointments ?? 0 }}</strong><small>Consultations done</small></div>
          <div class="mn-doc-kpi is-blue" (click)="goTab('patients')"><span>New Patients</span><strong>{{ overview?.summary?.newPatients ?? 0 }}</strong><small>Last 7 days</small></div>
          <div class="mn-doc-kpi is-amber" (click)="goTab('consultations')"><span>Pending Consultations</span><strong>{{ overview?.summary?.pendingConsultations ?? 0 }}</strong><small>Active encounters</small></div>
          <div class="mn-doc-kpi is-teal" (click)="goTab('prescriptions')"><span>Total Prescriptions</span><strong>{{ overview?.summary?.totalPrescriptions ?? 0 }}</strong><small>Issued Rx</small></div>
          <div class="mn-doc-kpi is-amber" (click)="goTab('lab-reports')"><span>Pending Lab Reports</span><strong>{{ overview?.summary?.pendingLabReports ?? 0 }}</strong><small>Awaiting results</small></div>
          <div class="mn-doc-kpi is-indigo" (click)="goTab('referrals')"><span>Patient Referrals</span><strong>{{ overview?.summary?.patientReferrals ?? 0 }}</strong><small>Inter-doctor / hospital</small></div>
          <div class="mn-doc-kpi is-teal" (click)="goTab('follow-ups')"><span>Upcoming Follow-ups</span><strong>{{ overview?.summary?.upcomingFollowUps ?? 0 }}</strong><small>Scheduled reviews</small></div>
        </div>

        <div class="mn-doc-overview-grid">
          <div class="mn-doc-card">
            <div class="mn-doc-card-head"><h3>Today's Appointment List</h3><button type="button" class="mn-doc-btn-sm" (click)="goTab('appointments')">View All</button></div>
            <div class="mn-doc-table-wrap">
              <table class="mn-doc-table">
                <thead><tr><th>Token</th><th>Patient</th><th>Slot</th><th>Status</th></tr></thead>
                <tbody>
                  @for (a of overview?.todaysAppointments || []; track a.id) {
                    <tr><td><code>#{{ a.tokenNumber }}</code></td><td>{{ a.patient?.fullName }}</td><td>{{ a.timeSlot }}</td><td><span [class]="statusClass(a.status)">{{ a.status }}</span></td></tr>
                  } @empty { <tr><td colspan="4" class="mn-doc-empty">No appointments scheduled for today.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>

          <div class="mn-doc-card">
            <div class="mn-doc-card-head"><h3>Recent Patients</h3><button type="button" class="mn-doc-btn-sm" (click)="goTab('patients')">Directory</button></div>
            <div class="mn-doc-table-wrap">
              <table class="mn-doc-table">
                <thead><tr><th>MRN</th><th>Name</th><th>Phone</th><th>Blood</th></tr></thead>
                <tbody>
                  @for (p of overview?.recentPatients || []; track p.id) {
                    <tr style="cursor:pointer" (click)="openPatientDetail(p)"><td><code>{{ p.mrn }}</code></td><td><strong>{{ p.fullName }}</strong></td><td>{{ p.phone }}</td><td>{{ p.bloodGroup || '—' }}</td></tr>
                  } @empty { <tr><td colspan="4" class="mn-doc-empty">No recent patients.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>

          <div class="mn-doc-card">
            <div class="mn-doc-card-head"><h3>Upcoming Appointments</h3><button type="button" class="mn-doc-btn-sm" (click)="goTab('appointments')">Manage</button></div>
            <div class="mn-doc-table-wrap">
              <table class="mn-doc-table">
                <thead><tr><th>Date</th><th>Patient</th><th>Type</th><th>Status</th></tr></thead>
                <tbody>
                  @for (a of overview?.upcomingAppointments || []; track a.id) {
                    <tr><td>{{ a.appointmentDate }}</td><td>{{ a.patient?.fullName }}</td><td>{{ a.visitType }}</td><td><span [class]="statusClass(a.status)">{{ a.status }}</span></td></tr>
                  } @empty { <tr><td colspan="4" class="mn-doc-empty">No upcoming appointments.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>

          <div class="mn-doc-card">
            <div class="mn-doc-card-head"><h3>Recent Activities</h3><button type="button" class="mn-doc-btn-sm" (click)="goTab('reports')">Reports</button></div>
            <div class="mn-doc-feed">
              @for (act of (overview?.recentActivities || []).slice(0, 6); track act.id) {
                <div class="mn-doc-feed-item">
                  <strong>{{ formatActivityLabel(act.action) }}</strong>
                  <small>{{ act.actor?.fullName || act.resource }} &bull; {{ act.createdAt | date:'short' }}</small>
                </div>
              } @empty {
                <div class="mn-doc-empty">No recent activity logged in this hospital yet.</div>
              }
            </div>
          </div>

          <div class="mn-doc-card">
            <div class="mn-doc-card-head"><h3>Notifications</h3><button type="button" class="mn-doc-btn-sm" (click)="goTab('notifications')">Inbox</button></div>
            <div class="mn-doc-feed">
              @for (n of (overview?.notifications || []).slice(0, 6); track n.id) {
                <div class="mn-doc-feed-item" style="cursor:pointer" (click)="markNotificationRead(n)">
                  <strong>{{ n.title }}</strong>
                  <small>{{ n.message }} &bull; {{ n.createdAt | date:'short' }}</small>
                </div>
              } @empty {
                <div class="mn-doc-empty">No notifications yet.</div>
              }
            </div>
          </div>
        </div>
      }

      <!-- 2. MY HOSPITALS -->
      @if (activeTab === 'hospitals') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head"><div><h3>My Assigned Hospitals &amp; Clinics ({{ hospitals.length }})</h3><p>Switch hospitals to view isolated patient records, appointments, and permissions.</p></div></div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Hospital</th><th>Type</th><th>Department</th><th>Designation</th><th>Permissions</th><th>Action</th></tr></thead>
              <tbody>
                @for (h of hospitals; track h.organizationId) {
                  <tr>
                    <td><strong>{{ h.organizationName }}</strong><small>{{ h.city || h.branchName }}</small></td>
                    <td><span class="mn-doc-badge-teal">{{ h.subType }}</span></td>
                    <td>{{ h.departmentName }}</td>
                    <td>{{ h.designation }}</td>
                    <td><small>View: {{ h.permissions.view ? 'Yes' : 'No' }} &bull; Edit: {{ h.permissions.edit ? 'Yes' : 'No' }} &bull; Delete: Blocked</small></td>
                    <td>
                      @if (h.isCurrent) {
                        <span class="mn-doc-status is-completed">Active</span>
                      } @else {
                        <button type="button" class="mn-doc-btn-primary" (click)="switchHospital(h.organizationId)">Switch</button>
                      }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="6" class="mn-doc-empty">No hospitals assigned.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 3. MY PATIENTS -->
      @if (activeTab === 'patients') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>My Patients ({{ filteredRows(patients).length }})</h3><p>Hospital-scoped patient records. Permanent deletion is disabled for clinical safety.</p></div>
            <div class="mn-doc-controls">
              <input class="mn-doc-input" [(ngModel)]="searchTerm" (ngModelChange)="page = 1" placeholder="Search MRN, name, phone..." />
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('patient')">+ Add Patient</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>MRN</th><th>Patient Name</th><th>Phone</th><th>Gender / Blood</th><th>Allergies</th><th>Actions</th></tr></thead>
              <tbody>
                @for (p of pagedRows(patients); track p.id) {
                  <tr>
                    <td><code>{{ p.mrn }}</code></td>
                    <td><strong>{{ p.fullName }}</strong><small>{{ p.email || '—' }}</small></td>
                    <td>{{ p.phone }}</td>
                    <td>{{ p.gender || '—' }} / {{ p.bloodGroup || '—' }}</td>
                    <td>{{ p.allergies || 'None' }}</td>
                    <td class="mn-doc-actions-cell">
                      <button type="button" class="mn-doc-btn-sm" (click)="openPatientDetail(p)">View History</button>
                      @if (can('edit')) { <button type="button" class="mn-doc-btn-sm" (click)="openEditPatient(p)">Edit</button> }
                      <button type="button" class="mn-doc-btn-sm" (click)="openDocumentModal(p)">Upload Doc</button>
                    </td>
                  </tr>
                } @empty { <tr><td colspan="6" class="mn-doc-empty">No patients found in this hospital.</td></tr> }
              </tbody>
            </table>
          </div>
          @if (filteredRows(patients).length > pageSize) {
            <div class="mn-doc-pager">
              <button type="button" class="mn-doc-btn-sm" [disabled]="page <= 1" (click)="page = page - 1">Prev</button>
              <span>Page {{ page }} of {{ totalPages(patients) }}</span>
              <button type="button" class="mn-doc-btn-sm" [disabled]="page >= totalPages(patients)" (click)="page = page + 1">Next</button>
            </div>
          }
        </div>
      }

      <!-- 4. APPOINTMENTS -->
      @if (activeTab === 'appointments') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>Appointments ({{ filteredRows(appointments).length }})</h3><p>Approve, reject, reschedule, complete, or cancel patient appointments.</p></div>
            <div class="mn-doc-controls">
              <input class="mn-doc-input" [(ngModel)]="searchTerm" (ngModelChange)="page = 1" placeholder="Search patient, token..." />
              <select class="mn-doc-select" [(ngModel)]="statusFilter" (ngModelChange)="page = 1">
                <option value="">All Statuses</option>
                <option value="Pending">Pending / Scheduled</option>
                <option value="Approved">Approved</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Rescheduled">Rescheduled</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Token</th><th>Patient</th><th>Date &amp; Slot</th><th>Complaint</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                @for (a of pagedRows(appointments); track a.id) {
                  <tr>
                    <td><code>#{{ a.tokenNumber }}</code></td>
                    <td><strong>{{ a.patient?.fullName || 'Patient' }}</strong><small>{{ a.patient?.mrn }}</small></td>
                    <td>{{ a.appointmentDate }} &bull; {{ a.timeSlot }}</td>
                    <td>{{ a.chiefComplaint || 'OPD Visit' }}</td>
                    <td><span [class]="statusClass(a.status)">{{ a.status }}</span></td>
                    <td class="mn-doc-actions-cell">
                      @if (can('approve')) { <button type="button" class="mn-doc-btn-sm" (click)="updateApptStatus(a, 'Approved')">Approve</button> }
                      @if (can('reject')) { <button type="button" class="mn-doc-btn-danger-sm" (click)="updateApptStatus(a, 'Rejected')">Reject</button> }
                      @if (can('edit')) { <button type="button" class="mn-doc-btn-sm" (click)="openRescheduleModal(a)">Reschedule</button> }
                      @if (can('complete')) { <button type="button" class="mn-doc-btn-teal-sm" (click)="updateApptStatus(a, 'Completed')">Complete</button> }
                      @if (can('cancel')) { <button type="button" class="mn-doc-btn-danger-sm" (click)="updateApptStatus(a, 'Cancelled')">Cancel</button> }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="6" class="mn-doc-empty">No appointments found.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 5. OPD MANAGEMENT -->
      @if (activeTab === 'opd') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>OPD Management ({{ filteredRows(opdVisits).length }})</h3><p>Create OPD visits, record vitals &amp; diagnosis, and complete consultations.</p></div>
            <div class="mn-doc-controls">
              <input class="mn-doc-input" [(ngModel)]="searchTerm" (ngModelChange)="page = 1" placeholder="Search OPD visit..." />
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('opd')">+ New OPD Visit</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Visit #</th><th>Patient</th><th>Complaint &amp; Vitals</th><th>Diagnosis</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                @for (v of pagedRows(opdVisits); track v.id) {
                  <tr>
                    <td><code>{{ v.visitNo }}</code></td>
                    <td><strong>{{ v.patientName }}</strong><small>{{ v.patientMrn }}</small></td>
                    <td>{{ v.chiefComplaint }}<small>{{ v.vitals || 'Vitals pending' }}</small></td>
                    <td>{{ v.diagnosis || '—' }}<small>{{ v.treatmentNotes }}</small></td>
                    <td><span [class]="statusClass(v.status)">{{ v.status }}</span></td>
                    <td class="mn-doc-actions-cell">
                      @if (can('edit')) { <button type="button" class="mn-doc-btn-sm" (click)="editOpdVisit(v)">Update</button> }
                      @if (can('complete') && v.status !== 'Completed') { <button type="button" class="mn-doc-btn-teal-sm" (click)="completeOpdVisit(v)">Complete</button> }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="6" class="mn-doc-empty">No OPD visits recorded yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 6. IPD MANAGEMENT -->
      @if (activeTab === 'ipd') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>IPD Management ({{ admissions.length }} Admitted &bull; {{ ipdNotes.length }} Notes)</h3><p>Admitted patients, clinical notes, treatment plans, admission requests, and discharge summaries.</p></div>
            <div class="mn-doc-controls">
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('ipd')">+ Add IPD Note / Request</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Admission #</th><th>Patient</th><th>Ward / Bed</th><th>Diagnosis</th><th>Status</th></tr></thead>
              <tbody>
                @for (adm of admissions; track adm.id) {
                  <tr>
                    <td><code>{{ adm.admissionNumber }}</code></td>
                    <td><strong>{{ adm.patient?.fullName }}</strong><small>{{ adm.patient?.mrn }}</small></td>
                    <td>{{ adm.bed ? (adm.bed.wardName + ' / ' + adm.bed.bedNumber) : 'Assigned' }}</td>
                    <td>{{ adm.diagnosis || '—' }}</td>
                    <td><span [class]="statusClass(adm.status)">{{ adm.status }}</span></td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-doc-empty">No admitted IPD patients currently.</td></tr> }
              </tbody>
            </table>
          </div>
          <h4 style="margin:18px 0 10px;">IPD Clinical Notes, Admission &amp; Discharge Requests</h4>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Type</th><th>Patient</th><th>Notes / Summary</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                @for (n of ipdNotes; track n.id) {
                  <tr><td><code>{{ n.noteType }}</code></td><td>{{ n.patientName }}</td><td>{{ n.notes }}</td><td><span [class]="statusClass(n.status)">{{ n.status }}</span></td><td>{{ n.createdAt | date:'short' }}</td></tr>
                } @empty { <tr><td colspan="5" class="mn-doc-empty">No IPD notes or requests recorded.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 7. CONSULTATIONS -->
      @if (activeTab === 'consultations') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>Consultations ({{ filteredRows(consultations).length }})</h3><p>Start consultations, document clinical notes &amp; treatment plans, prescribe, or refer.</p></div>
            <div class="mn-doc-controls">
              <input class="mn-doc-input" [(ngModel)]="searchTerm" (ngModelChange)="page = 1" placeholder="Search consultation..." />
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('consultation')">+ Start Consultation</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Consult #</th><th>Patient</th><th>Diagnosis &amp; Plan</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                @for (c of pagedRows(consultations); track c.id) {
                  <tr>
                    <td><code>{{ c.consultNo }}</code></td>
                    <td><strong>{{ c.patientName }}</strong><small>{{ c.chiefComplaint }}</small></td>
                    <td>{{ c.diagnosis || 'Pending diagnosis' }}<small>{{ c.treatmentPlan || c.clinicalNotes }}</small></td>
                    <td><span [class]="statusClass(c.status)">{{ c.status }}</span></td>
                    <td class="mn-doc-actions-cell">
                      @if (can('edit')) { <button type="button" class="mn-doc-btn-sm" (click)="editConsultation(c)">Update</button> }
                      @if (can('create')) {
                        <button type="button" class="mn-doc-btn-sm" (click)="openRxForPatient(c.patientId)">+ Rx</button>
                        <button type="button" class="mn-doc-btn-sm" (click)="openReferralForPatient(c.patientId)">Refer</button>
                      }
                      @if (can('complete') && c.status !== 'Completed') { <button type="button" class="mn-doc-btn-teal-sm" (click)="completeConsultation(c)">Complete</button> }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-doc-empty">No consultations started yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 8. PRESCRIPTIONS -->
      @if (activeTab === 'prescriptions') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>Prescriptions ({{ filteredRows(prescriptions).length }})</h3><p>Draft, finalize, print, download, amend, or cancel with mandatory audit reason.</p></div>
            <div class="mn-doc-controls">
              <input class="mn-doc-input" [(ngModel)]="searchTerm" (ngModelChange)="page = 1" placeholder="Search Rx#, patient..." />
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('prescription')">+ Create Prescription</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Rx #</th><th>Patient</th><th>Diagnosis &amp; Medicines</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                @for (rx of pagedRows(prescriptions); track rx.id) {
                  <tr>
                    <td><code>{{ rx.rxNumber }}</code></td>
                    <td><strong>{{ rx.patientName }}</strong><small>{{ rx.patientMrn }}</small></td>
                    <td>{{ rx.diagnosis || '—' }}<small>{{ (rx.medicines || []).length }} medicine(s)</small></td>
                    <td><span [class]="statusClass(rx.status)">{{ rx.status }}</span></td>
                    <td class="mn-doc-actions-cell">
                      <button type="button" class="mn-doc-btn-sm" (click)="viewRxDetail(rx)">Print / View</button>
                      @if (!rx.isFinalized && can('edit')) {
                        <button type="button" class="mn-doc-btn-sm" (click)="editDraftRx(rx)">Edit Draft</button>
                        <button type="button" class="mn-doc-btn-teal-sm" (click)="finalizeRx(rx)">Finalize</button>
                      }
                      @if (rx.isFinalized && rx.status !== 'Cancelled' && can('edit')) {
                        <button type="button" class="mn-doc-btn-sm" (click)="openReasonModal('amend', rx)">Amend</button>
                      }
                      @if (rx.status !== 'Cancelled' && can('cancel')) {
                        <button type="button" class="mn-doc-btn-danger-sm" (click)="openReasonModal('cancel', rx)">Cancel</button>
                      }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-doc-empty">No prescriptions created yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 9. MEDICAL RECORDS -->
      @if (activeTab === 'medical-records') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>Medical Records &amp; Documents</h3><p>Immutable clinical history, uploaded documents, and authorized reports.</p></div>
            <div class="mn-doc-controls">
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('document')">+ Upload Document</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Patient</th><th>Mode</th><th>Diagnosis / Notes</th><th>Vitals</th><th>Recorded</th></tr></thead>
              <tbody>
                @for (r of clinicalRecords; track r.id) {
                  <tr><td><strong>{{ r.patient?.fullName }}</strong><small>{{ r.patient?.mrn }}</small></td><td>{{ r.visitMode }}</td><td>{{ r.diagnosis || r.symptoms || '—' }}<small>{{ r.clinicalNotes }}</small></td><td>BP {{ r.bp || '-' }} &bull; SpO2 {{ r.spo2 || '-' }}</td><td>{{ r.recordedAt | date:'short' }}</td></tr>
                } @empty { <tr><td colspan="5" class="mn-doc-empty">No clinical records found.</td></tr> }
              </tbody>
            </table>
          </div>
          <h4 style="margin:18px 0 10px;">Uploaded Medical Documents ({{ patientDocuments.length }})</h4>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Title</th><th>Patient</th><th>Type</th><th>Reference</th><th>Uploaded</th></tr></thead>
              <tbody>
                @for (d of patientDocuments; track d.id) {
                  <tr><td><strong>{{ d.title }}</strong></td><td>{{ d.patientName }}</td><td><span class="mn-doc-badge-teal">{{ d.documentType }}</span></td><td><code>{{ d.fileUrlOrRef }}</code></td><td>{{ d.createdAt | date:'short' }}</td></tr>
                } @empty { <tr><td colspan="5" class="mn-doc-empty">No documents uploaded yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 10. LAB REPORTS -->
      @if (activeTab === 'lab-reports') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>Laboratory Reports ({{ filteredRows(labOrders).length }})</h3><p>Order lab tests, track pending samples, and review completed results.</p></div>
            <div class="mn-doc-controls">
              <input class="mn-doc-input" [(ngModel)]="searchTerm" (ngModelChange)="page = 1" placeholder="Search test, patient..." />
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('lab')">+ Request Lab Test</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Test Name</th><th>Patient</th><th>Result Summary</th><th>Status</th><th>Ordered</th></tr></thead>
              <tbody>
                @for (l of pagedRows(labOrders); track l.id) {
                  <tr><td><strong>{{ l.testName }}</strong><small>{{ l.category || 'Pathology' }}</small></td><td>{{ l.patient?.fullName }}</td><td>{{ l.resultSummary || 'Awaiting lab report' }}</td><td><span [class]="statusClass(l.status)">{{ l.status }}</span></td><td>{{ l.createdAt | date:'short' }}</td></tr>
                } @empty { <tr><td colspan="5" class="mn-doc-empty">No lab orders found.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 11. REFERRALS -->
      @if (activeTab === 'referrals') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>Patient Referrals ({{ referrals.length }})</h3><p>Refer patients to specialists or other hospitals and manage referral status.</p></div>
            <div class="mn-doc-controls">
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('referral')">+ Create Referral</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Ref #</th><th>Patient</th><th>Target Doctor / Hospital</th><th>Urgency &amp; Reason</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                @for (r of referrals; track r.id) {
                  <tr>
                    <td><code>{{ r.refCode }}</code></td>
                    <td><strong>{{ r.patientName }}</strong><small>{{ r.patientMrn }}</small></td>
                    <td>{{ r.targetDoctorName }}<small>{{ r.targetHospitalName }} ({{ r.department }})</small></td>
                    <td><strong>{{ r.urgency }}</strong><small>{{ r.reason }}</small></td>
                    <td><span [class]="statusClass(r.status)">{{ r.status }}</span></td>
                    <td class="mn-doc-actions-cell">
                      @if (can('approve')) { <button type="button" class="mn-doc-btn-sm" (click)="setReferralStatus(r, 'Approved')">Accept</button> }
                      @if (can('reject')) { <button type="button" class="mn-doc-btn-danger-sm" (click)="setReferralStatus(r, 'Rejected')">Reject</button> }
                      @if (can('complete')) { <button type="button" class="mn-doc-btn-teal-sm" (click)="setReferralStatus(r, 'Completed')">Complete</button> }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="6" class="mn-doc-empty">No referrals recorded yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 12. FOLLOW-UPS -->
      @if (activeTab === 'follow-ups') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>Follow-up Management ({{ followUps.length }})</h3><p>Schedule, reschedule, and complete patient follow-up visits.</p></div>
            <div class="mn-doc-controls">
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('followup')">+ Schedule Follow-up</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Patient</th><th>Follow-up Date</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                @for (f of followUps; track f.id) {
                  <tr>
                    <td><strong>{{ f.patientName }}</strong><small>{{ f.patientMrn }}</small></td>
                    <td>{{ f.followUpDate }}</td>
                    <td>{{ f.reason }}<small>{{ f.notes }}</small></td>
                    <td><span [class]="statusClass(f.status)">{{ f.status }}</span></td>
                    <td class="mn-doc-actions-cell">
                      @if (f.status !== 'Completed' && can('edit')) { <button type="button" class="mn-doc-btn-sm" (click)="rescheduleFollowUp(f)">Reschedule</button> }
                      @if (can('complete') && f.status !== 'Completed') { <button type="button" class="mn-doc-btn-teal-sm" (click)="completeFollowUp(f)">Mark Completed</button> }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-doc-empty">No follow-ups scheduled yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 13. DUTY SCHEDULE -->
      @if (activeTab === 'duty-schedule') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>Duty Schedule &amp; OPD Timings</h3><p>{{ dutySchedule?.department }} &bull; {{ dutySchedule?.opdTimings }}</p></div>
            <div class="mn-doc-controls">
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('schedule')">Request Schedule Change</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Days</th><th>Shift</th><th>Timing</th><th>Location / Ward</th></tr></thead>
              <tbody>
                @for (s of dutySchedule?.shifts || []; track s.day) {
                  <tr><td><strong>{{ s.day }}</strong></td><td>{{ s.shift }}</td><td>{{ s.timing }}</td><td>{{ s.ward }}</td></tr>
                }
              </tbody>
            </table>
          </div>
          <h4 style="margin:18px 0 10px;">Schedule Change Requests</h4>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Shift</th><th>Requested Date</th><th>Reason</th><th>Status</th></tr></thead>
              <tbody>
                @for (r of dutySchedule?.changeRequests || []; track r.id) {
                  <tr><td>{{ r.shiftLabel }}</td><td>{{ r.requestedDate }}</td><td>{{ r.reason }}</td><td><span [class]="statusClass(r.status)">{{ r.status }}</span></td></tr>
                } @empty { <tr><td colspan="4" class="mn-doc-empty">No schedule change requests.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 14. LEAVE MANAGEMENT -->
      @if (activeTab === 'leaves') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>Leave Management ({{ leaves.length }})</h3><p>Apply for leave, track approvals, or cancel pending requests.</p></div>
            <div class="mn-doc-controls">
              @if (can('create')) { <button type="button" class="mn-doc-btn-primary" (click)="openModal('leave')">+ Apply for Leave</button> }
            </div>
          </div>
          <div class="mn-doc-table-wrap">
            <table class="mn-doc-table">
              <thead><tr><th>Type</th><th>Dates</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                @for (l of leaves; track l.id) {
                  <tr>
                    <td><strong>{{ l.leaveType }}</strong></td>
                    <td>{{ l.startDate }} to {{ l.endDate }}</td>
                    <td>{{ l.reason }}</td>
                    <td><span [class]="statusClass(l.status)">{{ l.status }}</span></td>
                    <td>@if (l.status === 'Pending' && can('cancel')) { <button type="button" class="mn-doc-btn-danger-sm" (click)="cancelLeave(l)">Cancel</button> }</td>
                  </tr>
                } @empty { <tr><td colspan="5" class="mn-doc-empty">No leave requests submitted.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 15. NOTIFICATIONS -->
      @if (activeTab === 'notifications') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head"><div><h3>Notifications ({{ notifications.length }})</h3><p>Hospital circulars, appointment alerts, and system notices.</p></div></div>
          <div class="mn-doc-feed">
            @for (n of notifications; track n.id) {
              <div class="mn-doc-feed-item" style="cursor:pointer" (click)="markNotificationRead(n)">
                <div style="display:flex;justify-content:space-between;"><strong>{{ n.title }}</strong><span [class]="n.isRead ? 'mn-doc-status is-completed' : 'mn-doc-status is-pending'">{{ n.isRead ? 'Read' : 'New' }}</span></div>
                <small>{{ n.message }} &bull; {{ n.createdAt | date:'short' }}</small>
              </div>
            } @empty { <div class="mn-doc-empty">No notifications found.</div> }
          </div>
        </div>
        <app-my-payslips-card />
        <app-hospital-meetings [canManage]="false" />
      }

      @if (activeTab === 'my-payroll') {
        <app-my-payslips-card />
        <app-hospital-meetings [canManage]="false" />
      }

      <!-- 16. REPORTS -->
      @if (activeTab === 'reports') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head">
            <div><h3>Hospital-Specific Clinical Reports</h3><p>{{ hospitalContext?.organizationName }} &bull; Generated {{ reportData?.generatedAt | date:'short' }}</p></div>
            <div class="mn-doc-controls">
              <select class="mn-doc-select" [(ngModel)]="reportType" (ngModelChange)="loadReports()">
                <option value="daily">Daily Patient Report</option>
                <option value="monthly">Monthly Patient Report</option>
                <option value="appointments">Appointment Report</option>
                <option value="consultations">Consultation Report</option>
                <option value="prescriptions">Prescription Report</option>
                <option value="referrals">Referral Report</option>
              </select>
              <button type="button" class="mn-doc-btn-primary" (click)="printWindow()">Print Report</button>
            </div>
          </div>
          <div class="mn-doc-kpi-grid">
            <div class="mn-doc-kpi is-blue"><span>Total Patients</span><strong>{{ reportData?.metrics?.totalPatients ?? 0 }}</strong></div>
            <div class="mn-doc-kpi is-teal"><span>Total Appointments</span><strong>{{ reportData?.metrics?.totalAppointments ?? 0 }}</strong></div>
            <div class="mn-doc-kpi is-green"><span>Completed Appointments</span><strong>{{ reportData?.metrics?.completedAppointments ?? 0 }}</strong></div>
            <div class="mn-doc-kpi is-amber"><span>Consultations</span><strong>{{ reportData?.metrics?.totalConsultations ?? 0 }}</strong></div>
            <div class="mn-doc-kpi is-indigo"><span>Prescriptions</span><strong>{{ reportData?.metrics?.totalPrescriptions ?? 0 }}</strong></div>
            <div class="mn-doc-kpi is-teal"><span>Referrals</span><strong>{{ reportData?.metrics?.totalReferrals ?? 0 }}</strong></div>
          </div>
        </div>
      }

      <!-- 17. MY PROFILE & 18. SETTINGS -->
      @if (activeTab === 'profile' || activeTab === 'settings') {
        <div class="mn-doc-card">
          <div class="mn-doc-card-head"><div><h3>{{ activeTab === 'profile' ? 'Doctor Profile' : 'Hospital Settings & RBAC Permissions' }}</h3><p>Verified account details assigned by Hospital Admin and hospital-specific settings.</p></div></div>
          @if (activeTab === 'profile') {
            <div class="mn-doc-form" style="margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--mn-border-color,#e2e8f0);">
              <div class="mn-doc-field"><label>Full Name</label><input class="mn-doc-input" [ngModel]="profileForm.fullName" name="docFull" readonly disabled /></div>
              <div class="mn-doc-field"><label>Email</label><input class="mn-doc-input" [ngModel]="profileForm.email" name="docEmail" readonly disabled /></div>
              <div class="mn-doc-field"><label>Phone</label><input class="mn-doc-input" [ngModel]="profileForm.phone || '—'" name="docPhone" readonly disabled /></div>
              <div class="mn-doc-field"><label>Assigned Role</label><input class="mn-doc-input" [ngModel]="profileForm.roleName" name="docRole" readonly disabled /></div>
              <div class="mn-doc-field"><label>Hospital &amp; Branch</label><input class="mn-doc-input" [ngModel]="profileForm.hospitalName + ' • ' + profileForm.branchName" name="docHosp" readonly disabled /></div>
              <div class="mn-doc-field"><label>Department</label><input class="mn-doc-input" [ngModel]="profileForm.departmentName" name="docDept" readonly disabled /></div>
            </div>
          }
          <form class="mn-doc-form" (ngSubmit)="saveProfile()">
            <div class="mn-doc-field"><label>Designation</label><input class="mn-doc-input" [(ngModel)]="profileForm.designation" name="docDesig" /></div>
            <div class="mn-doc-field"><label>Specialization</label><input class="mn-doc-input" [(ngModel)]="profileForm.specialization" name="docSpec" /></div>
            <div class="mn-doc-field"><label>Medical Registration No</label><input class="mn-doc-input" [(ngModel)]="profileForm.registrationNo" name="docReg" /></div>
            <div class="mn-doc-field"><label>OPD Timings</label><input class="mn-doc-input" [(ngModel)]="profileForm.opdTimings" name="docOpd" /></div>
            <div class="mn-doc-field" style="grid-column:1 / -1">
              <label><input type="checkbox" [(ngModel)]="profileForm.consentRequiredByDefault" name="docConsent" /> Require Patient Consent Check on Record Edits</label>
            </div>
            <div class="mn-doc-form-actions"><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">{{ saving ? 'Saving...' : 'Save Profile & Settings' }}</button></div>
          </form>

          <h4 style="margin:20px 0 10px;">Active RBAC Permissions at {{ hospitalContext?.organizationName }}</h4>
          <div class="mn-doc-perm-row">
            <span class="mn-doc-badge-teal">Create: {{ hospitalContext?.permissions?.create ? 'Allowed' : 'Blocked' }}</span>
            <span class="mn-doc-badge-teal">View: {{ hospitalContext?.permissions?.view ? 'Allowed' : 'Blocked' }}</span>
            <span class="mn-doc-badge-teal">Edit: {{ hospitalContext?.permissions?.edit ? 'Allowed' : 'Blocked' }}</span>
            <span class="mn-doc-badge-teal">Approve: {{ hospitalContext?.permissions?.approve ? 'Allowed' : 'Blocked' }}</span>
            <span class="mn-doc-badge-teal">Reject: {{ hospitalContext?.permissions?.reject ? 'Allowed' : 'Blocked' }}</span>
            <span class="mn-doc-badge-teal">Complete: {{ hospitalContext?.permissions?.complete ? 'Allowed' : 'Blocked' }}</span>
            <span class="mn-doc-badge-teal">Cancel: {{ hospitalContext?.permissions?.cancel ? 'Allowed' : 'Blocked' }}</span>
            <span class="mn-doc-status is-rejected">Delete Clinical Records: Permanently Disabled</span>
          </div>
        </div>
        @if (activeTab === 'profile') {
          <app-my-payslips-card />
        }
      }

      <!-- MODAL: ADD / EDIT PATIENT, OPD, IPD, CONSULTATION, RX, DOC, LAB, REFERRAL, FOLLOWUP, SCHEDULE, LEAVE -->
      @if (activeModal) {
        <div class="mn-doc-modal-backdrop" (click)="closeModal()">
          <div class="mn-doc-modal-card" (click)="$event.stopPropagation()">
            <div class="mn-doc-card-head"><h3>{{ modalTitle() }}</h3><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Close</button></div>

            @if (activeModal === 'patient') {
              <form class="mn-doc-form" (ngSubmit)="savePatient()">
                <div class="mn-doc-field"><label>Full Name *</label><input class="mn-doc-input" [(ngModel)]="patientForm.fullName" name="pName" required /></div>
                <div class="mn-doc-field"><label>Phone *</label><input class="mn-doc-input" [(ngModel)]="patientForm.phone" name="pPhone" required /></div>
                <div class="mn-doc-field"><label>Email</label><input class="mn-doc-input" [(ngModel)]="patientForm.email" name="pEmail" /></div>
                <div class="mn-doc-field"><label>Blood Group</label><input class="mn-doc-input" [(ngModel)]="patientForm.bloodGroup" name="pBlood" placeholder="O+, A+, etc." /></div>
                <div class="mn-doc-field"><label>Allergies</label><input class="mn-doc-input" [(ngModel)]="patientForm.allergies" name="pAllergy" /></div>
                <div class="mn-doc-field"><label>Emergency Contact</label><input class="mn-doc-input" [(ngModel)]="patientForm.emergencyContact" name="pEmerg" /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Save Patient</button></div>
              </form>
            }

            @if (activeModal === 'reschedule') {
              <form class="mn-doc-form" (ngSubmit)="submitReschedule()">
                <div class="mn-doc-field"><label>New Date *</label><input class="mn-doc-input" type="date" [(ngModel)]="reschedForm.scheduledDate" name="rDate" required /></div>
                <div class="mn-doc-field"><label>Time Slot *</label><input class="mn-doc-input" [(ngModel)]="reschedForm.slotLabel" name="rSlot" placeholder="10:30 AM" required /></div>
                <div class="mn-doc-field" style="grid-column:1/-1"><label>Reason</label><input class="mn-doc-input" [(ngModel)]="reschedForm.reason" name="rReason" /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Confirm Reschedule</button></div>
              </form>
            }

            @if (activeModal === 'opd') {
              <form class="mn-doc-form" (ngSubmit)="saveOpdVisit()">
                @if (!editingId) {
                  <div class="mn-doc-field"><label>Patient *</label><select class="mn-doc-select" [(ngModel)]="opdForm.patientId" name="opdPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                }
                <div class="mn-doc-field"><label>Chief Complaint *</label><input class="mn-doc-input" [(ngModel)]="opdForm.chiefComplaint" name="opdComp" required /></div>
                <div class="mn-doc-field"><label>Vitals</label><input class="mn-doc-input" [(ngModel)]="opdForm.vitals" name="opdVit" placeholder="BP 120/80, Temp 98.6F" /></div>
                <div class="mn-doc-field"><label>Diagnosis</label><input class="mn-doc-input" [(ngModel)]="opdForm.diagnosis" name="opdDiag" /></div>
                <div class="mn-doc-field" style="grid-column:1/-1"><label>Treatment Notes</label><input class="mn-doc-input" [(ngModel)]="opdForm.treatmentNotes" name="opdTreat" /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Save OPD Visit</button></div>
              </form>
            }

            @if (activeModal === 'ipd') {
              <form class="mn-doc-form" (ngSubmit)="saveIpdNote()">
                <div class="mn-doc-field"><label>Patient *</label><select class="mn-doc-select" [(ngModel)]="ipdForm.patientId" name="ipdPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-doc-field"><label>Action Type *</label><select class="mn-doc-select" [(ngModel)]="ipdForm.noteType" name="ipdType"><option value="CLINICAL_NOTE">Clinical Note</option><option value="TREATMENT_PLAN">Treatment Plan</option><option value="ADMISSION_REQUEST">Request Admission</option><option value="DISCHARGE_SUMMARY">Prepare Discharge Summary</option><option value="DISCHARGE_APPROVAL_REQUEST">Request Discharge Approval</option></select></div>
                <div class="mn-doc-field"><label>Diagnosis / Ward</label><input class="mn-doc-input" [(ngModel)]="ipdForm.diagnosis" name="ipdDiag" /></div>
                <div class="mn-doc-field" style="grid-column:1/-1"><label>Clinical Notes / Plan *</label><input class="mn-doc-input" [(ngModel)]="ipdForm.notes" name="ipdNotes" required /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Save IPD Entry</button></div>
              </form>
            }

            @if (activeModal === 'consultation') {
              <form class="mn-doc-form" (ngSubmit)="saveConsultation()">
                @if (!editingId) {
                  <div class="mn-doc-field"><label>Patient *</label><select class="mn-doc-select" [(ngModel)]="consultForm.patientId" name="conPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                }
                <div class="mn-doc-field"><label>Chief Complaint *</label><input class="mn-doc-input" [(ngModel)]="consultForm.chiefComplaint" name="conComp" required /></div>
                <div class="mn-doc-field"><label>Diagnosis</label><input class="mn-doc-input" [(ngModel)]="consultForm.diagnosis" name="conDiag" /></div>
                <div class="mn-doc-field"><label>Clinical Notes</label><input class="mn-doc-input" [(ngModel)]="consultForm.clinicalNotes" name="conNotes" /></div>
                <div class="mn-doc-field" style="grid-column:1/-1"><label>Treatment Plan</label><input class="mn-doc-input" [(ngModel)]="consultForm.treatmentPlan" name="conPlan" /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Save Consultation</button></div>
              </form>
            }

            @if (activeModal === 'prescription') {
              <form class="mn-doc-form" (ngSubmit)="savePrescription()">
                <div class="mn-doc-field"><label>Patient *</label><select class="mn-doc-select" [(ngModel)]="rxForm.patientId" name="rxPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-doc-field"><label>Diagnosis</label><input class="mn-doc-input" [(ngModel)]="rxForm.diagnosis" name="rxDiag" /></div>
                <div class="mn-doc-field"><label>Status</label><select class="mn-doc-select" [(ngModel)]="rxForm.status" name="rxStatus"><option value="DRAFT">Draft</option><option value="FINALIZED">Finalize Now</option></select></div>
                <div class="mn-doc-field" style="grid-column:1/-1">
                  <label>Medicines *</label>
                  @for (m of rxForm.medicines; track $index) {
                    <div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr auto;gap:6px;margin-bottom:6px;">
                      <input class="mn-doc-input" [(ngModel)]="m.name" [name]="'medName' + $index" placeholder="Medicine *" required />
                      <input class="mn-doc-input" [(ngModel)]="m.dosage" [name]="'medDose' + $index" placeholder="500mg" required />
                      <input class="mn-doc-input" [(ngModel)]="m.frequency" [name]="'medFreq' + $index" placeholder="1-0-1" required />
                      <input class="mn-doc-input" [(ngModel)]="m.duration" [name]="'medDur' + $index" placeholder="5 days" required />
                      <button type="button" class="mn-doc-btn-danger-sm" (click)="removeMedRow($index)">&times;</button>
                    </div>
                  }
                  <button type="button" class="mn-doc-btn-sm" (click)="addMedRow()">+ Add Medicine</button>
                </div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Save Prescription</button></div>
              </form>
            }

            @if (activeModal === 'document') {
              <form class="mn-doc-form" (ngSubmit)="saveDocument()">
                <div class="mn-doc-field"><label>Patient *</label><select class="mn-doc-select" [(ngModel)]="docForm.patientId" name="dPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-doc-field"><label>Document Title *</label><input class="mn-doc-input" [(ngModel)]="docForm.title" name="dTitle" required /></div>
                <div class="mn-doc-field"><label>Type</label><input class="mn-doc-input" [(ngModel)]="docForm.documentType" name="dType" placeholder="ECG / Scan / Discharge" /></div>
                <div class="mn-doc-field"><label>File Reference / URL *</label><input class="mn-doc-input" [(ngModel)]="docForm.fileUrlOrRef" name="dRef" placeholder="report-ref.pdf" required /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Upload Record</button></div>
              </form>
            }

            @if (activeModal === 'lab') {
              <form class="mn-doc-form" (ngSubmit)="saveLabOrder()">
                <div class="mn-doc-field"><label>Patient *</label><select class="mn-doc-select" [(ngModel)]="labForm.patientId" name="lPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-doc-field"><label>Test Name *</label><input class="mn-doc-input" [(ngModel)]="labForm.testName" name="lTest" placeholder="CBC, Lipid Profile, HbA1c" required /></div>
                <div class="mn-doc-field"><label>Category</label><input class="mn-doc-input" [(ngModel)]="labForm.category" name="lCat" placeholder="Pathology" /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Request Test</button></div>
              </form>
            }

            @if (activeModal === 'referral') {
              <form class="mn-doc-form" (ngSubmit)="saveReferral()">
                <div class="mn-doc-field"><label>Patient *</label><select class="mn-doc-select" [(ngModel)]="refForm.patientId" name="rfPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-doc-field"><label>Target Hospital *</label><input class="mn-doc-input" [(ngModel)]="refForm.targetHospitalName" name="rfHosp" required /></div>
                <div class="mn-doc-field"><label>Target Doctor *</label><input class="mn-doc-input" [(ngModel)]="refForm.targetDoctorName" name="rfDoc" required /></div>
                <div class="mn-doc-field"><label>Urgency</label><select class="mn-doc-select" [(ngModel)]="refForm.urgency" name="rfUrg"><option value="ROUTINE">Routine</option><option value="URGENT">Urgent</option><option value="EMERGENCY">Emergency</option></select></div>
                <div class="mn-doc-field" style="grid-column:1/-1"><label>Referral Reason *</label><input class="mn-doc-input" [(ngModel)]="refForm.reason" name="rfReason" required /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Submit Referral</button></div>
              </form>
            }

            @if (activeModal === 'followup') {
              <form class="mn-doc-form" (ngSubmit)="saveFollowUp()">
                <div class="mn-doc-field"><label>Patient *</label><select class="mn-doc-select" [(ngModel)]="followForm.patientId" name="fuPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-doc-field"><label>Follow-up Date *</label><input class="mn-doc-input" type="date" [(ngModel)]="followForm.followUpDate" name="fuDate" required /></div>
                <div class="mn-doc-field" style="grid-column:1/-1"><label>Reason *</label><input class="mn-doc-input" [(ngModel)]="followForm.reason" name="fuReason" required /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Schedule Follow-up</button></div>
              </form>
            }

            @if (activeModal === 'schedule') {
              <form class="mn-doc-form" (ngSubmit)="saveScheduleChange()">
                <div class="mn-doc-field"><label>Shift *</label><input class="mn-doc-input" [(ngModel)]="schedForm.shiftLabel" name="scShift" required /></div>
                <div class="mn-doc-field"><label>Requested Date *</label><input class="mn-doc-input" type="date" [(ngModel)]="schedForm.requestedDate" name="scDate" required /></div>
                <div class="mn-doc-field" style="grid-column:1/-1"><label>Reason *</label><input class="mn-doc-input" [(ngModel)]="schedForm.reason" name="scReason" required /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Submit Request</button></div>
              </form>
            }

            @if (activeModal === 'leave') {
              <form class="mn-doc-form" (ngSubmit)="saveLeave()">
                <div class="mn-doc-field"><label>Leave Type *</label><select class="mn-doc-select" [(ngModel)]="leaveForm.leaveType" name="lvType"><option value="Casual Leave">Casual Leave</option><option value="Medical Leave">Medical Leave</option><option value="Conference / CME">Conference / CME</option><option value="Earned Leave">Earned Leave</option></select></div>
                <div class="mn-doc-field"><label>Start Date *</label><input class="mn-doc-input" type="date" [(ngModel)]="leaveForm.startDate" name="lvStart" required /></div>
                <div class="mn-doc-field"><label>End Date *</label><input class="mn-doc-input" type="date" [(ngModel)]="leaveForm.endDate" name="lvEnd" required /></div>
                <div class="mn-doc-field" style="grid-column:1/-1"><label>Reason *</label><input class="mn-doc-input" [(ngModel)]="leaveForm.reason" name="lvReason" required /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Submit Leave</button></div>
              </form>
            }

            @if (activeModal === 'reason') {
              <form class="mn-doc-form" (ngSubmit)="submitReasonAction()">
                <div class="mn-doc-field" style="grid-column:1/-1"><label>Mandatory Audit Reason *</label><input class="mn-doc-input" [(ngModel)]="reasonForm.reason" name="rsnText" placeholder="Provide clinical/audit reason..." required /></div>
                <div class="mn-doc-form-actions"><button type="button" class="mn-doc-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-doc-btn-primary" [disabled]="saving">Confirm</button></div>
              </form>
            }

            @if (activeModal === 'rxView' && selectedRx) {
              <div class="mn-doc-rx-print">
                <p><strong>{{ hospitalContext?.organizationName }}</strong> &bull; Rx #{{ selectedRx.rxNumber }}</p>
                <p>Patient: <strong>{{ selectedRx.patientName }}</strong> ({{ selectedRx.patientMrn }})</p>
                <p>Diagnosis: {{ selectedRx.diagnosis || '—' }}</p>
                <table class="mn-doc-table">
                  <thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr></thead>
                  <tbody>
                    @for (m of selectedRx.medicines || []; track $index) {
                      <tr><td>{{ m.name }}</td><td>{{ m.dosage }}</td><td>{{ m.frequency }}</td><td>{{ m.duration }}</td></tr>
                    }
                  </tbody>
                </table>
                <div class="mn-doc-form-actions" style="margin-top:12px;"><button type="button" class="mn-doc-btn-sm" (click)="downloadRx(selectedRx)">Download Rx</button><button type="button" class="mn-doc-btn-primary" (click)="printWindow()">Print / Save PDF</button></div>
              </div>
            }

            @if (activeModal === 'patientDetail' && selectedPatientDetail) {
              <div class="mn-doc-rx-print">
                <p><strong>{{ selectedPatientDetail.patient?.fullName }}</strong> ({{ selectedPatientDetail.patient?.mrn }}) &bull; {{ selectedPatientDetail.patient?.phone }}</p>
                <p>Blood Group: {{ selectedPatientDetail.patient?.bloodGroup || '—' }} &bull; Allergies: {{ selectedPatientDetail.patient?.allergies || 'None' }}</p>
                <p>Appointments: {{ selectedPatientDetail.patient?.appointments?.length || 0 }} &bull; Clinical Records: {{ selectedPatientDetail.patient?.clinicalRecords?.length || 0 }} &bull; Prescriptions: {{ selectedPatientDetail.prescriptions?.length || 0 }}</p>
                <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="mn-doc-btn-danger-sm" (click)="triggerEmergencyAccess(selectedPatientDetail.patient.id)">Log Emergency Access</button>
                  <button type="button" class="mn-doc-btn-primary" (click)="printWindow()">Print Summary</button>
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: var(--mn-font-sans, inherit); }
    .mn-doc-wrap { display: flex; flex-direction: column; gap: 18px; }
    .mn-doc-context-bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #cbd5e1); border-left: 4px solid #0d9488; border-radius: 14px; padding: 14px 18px; box-shadow: var(--mn-shadow-card, 0 2px 8px rgba(15,23,42,.04)); }
    .mn-doc-context-left { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .mn-doc-context-left strong { display: block; font-size: 15px; color: var(--mn-text-heading, #0f172a); }
    .mn-doc-context-left small { font-size: 12px; color: var(--mn-text-muted, #64748b); }
    .mn-doc-context-right { display: flex; align-items: center; gap: 10px; }
    .mn-doc-switch-label { font-size: 12px; font-weight: 700; color: var(--mn-text-muted, #475569); }
    .mn-doc-badge-teal { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(13,148,136,.14); color: #0d9488; font-size: 11.5px; font-weight: 700; }
    .mn-doc-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(195px, 1fr)); gap: 14px; }
    .mn-doc-kpi { background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #e2e8f0); border-top: 3px solid #0284c7; border-radius: 14px; padding: 16px 18px; display: flex; flex-direction: column; gap: 5px; cursor: pointer; box-shadow: var(--mn-shadow-card, 0 2px 8px rgba(15,23,42,.04)); transition: transform .16s ease, box-shadow .16s ease; }
    .mn-doc-kpi:hover { transform: translateY(-2px); box-shadow: 0 10px 22px rgba(2,132,199,.12); }
    .mn-doc-kpi.is-teal { border-top-color: #0d9488; }
    .mn-doc-kpi.is-amber { border-top-color: #f59e0b; }
    .mn-doc-kpi.is-green { border-top-color: #10b981; }
    .mn-doc-kpi.is-indigo { border-top-color: #4f46e5; }
    .mn-doc-kpi span { font-size: 12px; font-weight: 600; color: var(--mn-text-muted, #64748b); }
    .mn-doc-kpi strong { font-size: 25px; font-weight: 800; color: var(--mn-text-heading, #0f172a); line-height: 1.15; }
    .mn-doc-kpi small { font-size: 11.5px; color: var(--mn-text-muted, #64748b); }
    .mn-doc-overview-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 16px; }
    .mn-doc-card { background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #e2e8f0); border-radius: 16px; padding: 20px; box-shadow: var(--mn-shadow-card, 0 2px 10px rgba(15,23,42,.04)); }
    .mn-doc-card-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
    .mn-doc-card-head h3 { margin: 0 0 3px; font-size: 17px; font-weight: 700; color: var(--mn-text-heading, #0f172a); }
    .mn-doc-card-head p { margin: 0; font-size: 12.5px; color: var(--mn-text-muted, #64748b); }
    .mn-doc-controls { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .mn-doc-input, .mn-doc-select { height: 36px; padding: 0 11px; border-radius: 9px; border: 1px solid var(--mn-border-color, #cbd5e1); background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-body, #0f172a); font-size: 13px; }
    .mn-doc-table-wrap { width: 100%; overflow-x: auto; border-radius: 10px; border: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-doc-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .mn-doc-table th { text-align: left; padding: 10px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-muted, #64748b); border-bottom: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-doc-table td { padding: 11px 12px; border-bottom: 1px solid var(--mn-border-color, #f1f5f9); color: var(--mn-text-body, #334155); vertical-align: middle; }
    .mn-doc-table tbody tr:hover { background: rgba(2,132,199,.04); }
    .mn-doc-table td small { display: block; font-size: 11.5px; color: var(--mn-text-muted, #64748b); margin-top: 2px; }
    .mn-doc-actions-cell { white-space: nowrap; display: flex; gap: 5px; flex-wrap: wrap; }
    .mn-doc-btn-primary { height: 36px; padding: 0 14px; border-radius: 9px; border: none; background: linear-gradient(135deg, #0284c7, #0d9488); color: #ffffff; font-size: 12.5px; font-weight: 600; cursor: pointer; }
    .mn-doc-btn-sm { height: 30px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--mn-border-color, #cbd5e1); background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-body, #0f172a); font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-doc-btn-teal-sm { height: 30px; padding: 0 10px; border-radius: 8px; border: none; background: #0d9488; color: #ffffff; font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-doc-btn-danger-sm { height: 30px; padding: 0 10px; border-radius: 8px; border: 1px solid rgba(239,68,68,.35); background: rgba(239,68,68,.12); color: #ef4444; font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-doc-status { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; background: var(--mn-surface-muted, #e2e8f0); color: var(--mn-text-body, #334155); }
    .mn-doc-status.is-pending { background: rgba(245,158,11,.15); color: #d97706; }
    .mn-doc-status.is-approved, .mn-doc-status.is-completed { background: rgba(16,185,129,.15); color: #10b981; }
    .mn-doc-status.is-rejected, .mn-doc-status.is-cancelled { background: rgba(239,68,68,.14); color: #ef4444; }
    .mn-doc-status.is-progress, .mn-doc-status.is-referred, .mn-doc-status.is-rescheduled { background: rgba(2,132,199,.15); color: #0284c7; }
    .mn-doc-empty { text-align: center; padding: 22px; color: var(--mn-text-muted, #64748b); font-size: 13px; }
    .mn-doc-feed { display: flex; flex-direction: column; gap: 10px; }
    .mn-doc-feed-item { padding: 10px 12px; border-radius: 10px; background: var(--mn-surface-muted, #f8fafc); border: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-doc-feed-item strong { display: block; font-size: 13px; color: var(--mn-text-heading, #0f172a); }
    .mn-doc-feed-item small { font-size: 12px; color: var(--mn-text-muted, #64748b); }
    .mn-doc-perm-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .mn-doc-pager { display: flex; justify-content: flex-end; align-items: center; gap: 10px; margin-top: 12px; font-size: 12.5px; color: var(--mn-text-muted, #64748b); }
    .mn-doc-modal-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,.58); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1200; }
    .mn-doc-modal-card { width: min(740px, 100%); max-height: 90vh; overflow-y: auto; background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #cbd5e1); border-radius: 16px; padding: 22px; box-shadow: 0 24px 60px rgba(15,23,42,.25); color: var(--mn-text-body, #0f172a); }
    .mn-doc-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .mn-doc-field { display: flex; flex-direction: column; gap: 5px; }
    .mn-doc-field label { font-size: 11.5px; font-weight: 700; color: var(--mn-text-muted, #475569); }
    .mn-doc-form-actions { grid-column: 1 / -1; display: flex; justify-content: flex-end; gap: 8px; padding-top: 8px; border-top: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-doc-spinner { width: 16px; height: 16px; border: 2px solid rgba(2,132,199,.25); border-top-color: #0284c7; border-radius: 50%; display: inline-block; animation: mnDocSpin .7s linear infinite; }
    .mn-doc-loading-bar { width: 100%; height: 4px; border-radius: 999px; background: rgba(2,132,199,.15); overflow: hidden; }
    .mn-doc-loading-bar span { display: block; width: 40%; height: 100%; background: linear-gradient(90deg, #0284c7, #0d9488); border-radius: 999px; animation: mnDocSlide 1.1s ease-in-out infinite; }
    @keyframes mnDocSlide { 0% { transform: translateX(-100%); } 100% { transform: translateX(350%); } }
    @keyframes mnDocSpin { to { transform: rotate(360deg); } }
    @media (max-width: 720px) { .mn-doc-overview-grid { grid-template-columns: 1fr; } }
  `],
})
export class DoctorWorkspaceComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);

  private hasInit = false;
  @Input() set initialTab(tab: DoctorTab | undefined) {
    if (tab && tab !== this.activeTab) {
      this.activeTab = tab;
      if (this.hasInit) this.loadTab(tab);
    }
  }

  activeTab: DoctorTab = 'overview';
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
  appointments: any[] = [];
  opdVisits: any[] = [];
  admissions: any[] = [];
  ipdNotes: any[] = [];
  consultations: any[] = [];
  prescriptions: any[] = [];
  clinicalRecords: any[] = [];
  patientDocuments: any[] = [];
  labOrders: any[] = [];
  referrals: any[] = [];
  followUps: any[] = [];
  dutySchedule: any = null;
  leaves: any[] = [];
  notifications: any[] = [];
  reportType = 'daily';
  reportData: any = null;

  activeModal: string | null = null;
  editingId: string | null = null;
  selectedRx: any = null;
  selectedPatientDetail: any = null;
  reasonActionType: 'amend' | 'cancel' = 'cancel';

  patientForm = { fullName: '', phone: '', email: '', bloodGroup: '', allergies: '', emergencyContact: '' };
  reschedForm = { scheduledDate: '', slotLabel: '', reason: '' };
  opdForm = { patientId: '', chiefComplaint: '', vitals: '', diagnosis: '', treatmentNotes: '' };
  ipdForm = { patientId: '', noteType: 'CLINICAL_NOTE', diagnosis: '', notes: '' };
  consultForm = { patientId: '', chiefComplaint: '', diagnosis: '', clinicalNotes: '', treatmentPlan: '' };
  rxForm = { patientId: '', diagnosis: '', status: 'DRAFT', medicines: [{ name: '', dosage: '500mg', frequency: '1-0-1', duration: '5 days' }] };
  docForm = { patientId: '', title: '', documentType: 'Report', fileUrlOrRef: '' };
  labForm = { patientId: '', testName: '', category: 'Pathology' };
  refForm = { patientId: '', targetHospitalName: '', targetDoctorName: '', urgency: 'ROUTINE', reason: '' };
  followForm = { patientId: '', followUpDate: '', reason: '' };
  schedForm = { shiftLabel: 'Morning OPD', requestedDate: '', reason: '' };
  leaveForm = { leaveType: 'Casual Leave', startDate: '', endDate: '', reason: '' };
  reasonForm = { reason: '' };
  profileForm: any = { fullName: '', email: '', phone: '', roleName: 'Doctor', hospitalName: '', branchName: '', departmentName: '', designation: '', specialization: '', registrationNo: '', opdTimings: '', consentRequiredByDefault: true };

  ngOnInit(): void {
    this.hasInit = true;
    this.selectedHospitalId = this.auth.currentUser()?.organizationId || '';
    this.loadHospitals();
    this.loadTab(this.activeTab);
  }

  can(action: string): boolean {
    const perms = this.hospitalContext?.permissions;
    if (!perms) return true;
    return !!perms[action];
  }

  goTab(tab: DoctorTab): void {
    const role = this.auth.currentUser()?.role || 'employee';
    if (tab === 'overview') {
      void this.router.navigateByUrl(`/${role}/dashboard`);
    } else {
      void this.router.navigateByUrl(`/${role}/doctor/${tab}`);
    }
  }

  loadHospitals(): void {
    this.http.get<any[]>(API_ENDPOINTS.doctor.hospitals).subscribe({
      next: (rows) => {
        this.hospitals = rows || [];
        const current = this.hospitals.find((h) => h.isCurrent);
        if (current) this.selectedHospitalId = current.organizationId;
        this.cdr.markForCheck();
      },
      error: () => undefined,
    });
  }

  switchHospital(organizationId: string): void {
    if (!organizationId || organizationId === this.auth.currentUser()?.organizationId) return;
    this.switchingHospital = true;
    this.http
      .post<any>(API_ENDPOINTS.doctor.switchHospital, { organizationId })
      .pipe(finalize(() => { this.switchingHospital = false; this.cdr.markForCheck(); }))
      .subscribe({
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

  loadTab(tab: DoctorTab): void {
    this.loading = true;
    const done = () => { this.loading = false; this.cdr.markForCheck(); };
    const fail = (err: any) => this.toast.error(err?.error?.message || 'Failed to load data.');

    if (!this.hospitalContext || tab === 'overview') {
      this.http.get<any>(API_ENDPOINTS.doctor.overview).pipe(finalize(done)).subscribe({
        next: (d) => { this.overview = d; this.hospitalContext = d?.hospitalContext || this.hospitalContext; this.cdr.markForCheck(); },
        error: fail,
      });
      if (tab === 'overview') return;
    }

    switch (tab) {
      case 'hospitals': this.loadHospitals(); done(); break;
      case 'patients': this.http.get<any[]>(API_ENDPOINTS.healthcare.patients).pipe(finalize(done)).subscribe({ next: (r) => (this.patients = r || []), error: fail }); break;
      case 'appointments': this.http.get<any[]>(API_ENDPOINTS.healthcare.appointments).pipe(finalize(done)).subscribe({ next: (r) => (this.appointments = r || []), error: fail }); break;
      case 'opd': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.doctor.opdVisits).pipe(finalize(done)).subscribe({ next: (r) => (this.opdVisits = r || []), error: fail }); break;
      case 'ipd': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.healthcare.admissions).subscribe({ next: (r) => { this.admissions = r || []; this.cdr.markForCheck(); }, error: fail }); this.http.get<any[]>(API_ENDPOINTS.doctor.ipdNotes).pipe(finalize(done)).subscribe({ next: (r) => (this.ipdNotes = r || []), error: fail }); break;
      case 'consultations': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.doctor.consultations).pipe(finalize(done)).subscribe({ next: (r) => (this.consultations = r || []), error: fail }); break;
      case 'prescriptions': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.doctor.prescriptions).pipe(finalize(done)).subscribe({ next: (r) => (this.prescriptions = r || []), error: fail }); break;
      case 'medical-records': this.ensurePatients(); this.http.get<any>(API_ENDPOINTS.doctor.medicalRecords).pipe(finalize(done)).subscribe({ next: (r) => { this.clinicalRecords = r?.clinicalRecords || []; this.patientDocuments = r?.documents || []; }, error: fail }); break;
      case 'lab-reports': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.healthcare.labOrders).pipe(finalize(done)).subscribe({ next: (r) => (this.labOrders = r || []), error: fail }); break;
      case 'referrals': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.doctor.referrals).pipe(finalize(done)).subscribe({ next: (r) => (this.referrals = r || []), error: fail }); break;
      case 'follow-ups': this.ensurePatients(); this.http.get<any[]>(API_ENDPOINTS.doctor.followUps).pipe(finalize(done)).subscribe({ next: (r) => (this.followUps = r || []), error: fail }); break;
      case 'duty-schedule': this.http.get<any>(API_ENDPOINTS.doctor.dutySchedule).pipe(finalize(done)).subscribe({ next: (r) => (this.dutySchedule = r), error: fail }); break;
      case 'leaves': this.http.get<any[]>(API_ENDPOINTS.doctor.leaves).pipe(finalize(done)).subscribe({ next: (r) => (this.leaves = r || []), error: fail }); break;
      case 'notifications': this.http.get<any[]>(API_ENDPOINTS.notifications).pipe(finalize(done)).subscribe({ next: (r) => (this.notifications = r || []), error: fail }); break;
      case 'reports': this.http.get<any>(API_ENDPOINTS.doctor.reports(this.reportType)).pipe(finalize(done)).subscribe({ next: (r) => (this.reportData = r), error: fail }); break;
      case 'profile':
      case 'settings': this.http.get<any>(API_ENDPOINTS.doctor.profile).pipe(finalize(done)).subscribe({ next: (r) => { if (r) this.profileForm = { ...this.profileForm, ...r }; }, error: fail }); break;
      default: done();
    }
  }

  private ensurePatients(): void {
    if (this.patients.length) return;
    this.http.get<any[]>(API_ENDPOINTS.healthcare.patients).subscribe({
      next: (r) => {
        this.patients = r || [];
        const firstId = this.patients[0]?.id || '';
        if (firstId) {
          this.opdForm.patientId ||= firstId;
          this.ipdForm.patientId ||= firstId;
          this.consultForm.patientId ||= firstId;
          this.rxForm.patientId ||= firstId;
          this.docForm.patientId ||= firstId;
          this.labForm.patientId ||= firstId;
          this.refForm.patientId ||= firstId;
          this.followForm.patientId ||= firstId;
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
    const list = this.filteredRows(rows);
    const start = (this.page - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  }

  totalPages(rows: any[]): number {
    return Math.max(1, Math.ceil(this.filteredRows(rows).length / this.pageSize));
  }

  statusClass(status: string): string {
    const s = (status || '').toLowerCase();
    if (s.includes('complete') || s.includes('approve')) return 'mn-doc-status is-completed';
    if (s.includes('reject') || s.includes('cancel')) return 'mn-doc-status is-rejected';
    if (s.includes('progress') || s.includes('refer') || s.includes('resched')) return 'mn-doc-status is-progress';
    return 'mn-doc-status is-pending';
  }

  modalTitle(): string {
    const titles: Record<string, string> = {
      patient: this.editingId ? 'Edit Patient Details' : 'Register New Patient',
      reschedule: 'Reschedule Appointment',
      opd: this.editingId ? 'Update OPD Visit' : 'Create OPD Visit',
      ipd: 'IPD Clinical Note / Request',
      consultation: this.editingId ? 'Update Consultation' : 'Start Consultation',
      prescription: 'Create Prescription',
      document: 'Upload Medical Document',
      lab: 'Request Laboratory Test',
      referral: 'Create Patient Referral',
      followup: 'Schedule Follow-up',
      schedule: 'Request Duty Schedule Change',
      leave: 'Apply for Leave',
      reason: this.reasonActionType === 'amend' ? 'Amend Finalized Prescription' : 'Cancel Prescription',
      rxView: 'Prescription Preview & Print',
      patientDetail: 'Patient Medical History',
    };
    return titles[this.activeModal || ''] || 'Details';
  }

  openModal(name: string): void {
    this.editingId = null;
    this.ensurePatients();
    this.activeModal = name;
  }

  closeModal(): void {
    this.activeModal = null;
    this.editingId = null;
  }

  openEditPatient(p: any): void {
    this.editingId = p.id;
    this.patientForm = { fullName: p.fullName || '', phone: p.phone || '', email: p.email || '', bloodGroup: p.bloodGroup || '', allergies: p.allergies || '', emergencyContact: p.emergencyContact || '' };
    this.activeModal = 'patient';
  }

  openPatientDetail(p: any): void {
    this.http.get<any>(API_ENDPOINTS.doctor.patientDetail(p.id)).subscribe({
      next: (d) => { this.selectedPatientDetail = d; this.activeModal = 'patientDetail'; this.cdr.markForCheck(); },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to load patient details.'),
    });
  }

  openDocumentModal(p: any): void {
    this.docForm = { patientId: p.id, title: '', documentType: 'Report', fileUrlOrRef: '' };
    this.activeModal = 'document';
  }

  triggerEmergencyAccess(patientId: string): void {
    const reason = window.prompt('Enter mandatory reason for Emergency Access override:');
    if (!reason || reason.trim().length < 5) return;
    this.http.post(API_ENDPOINTS.doctor.emergencyAccess, { patientId, reason }).subscribe({
      next: () => this.toast.warning('Emergency access logged to audit trail.'),
      error: (err) => this.toast.error(err?.error?.message || 'Emergency log failed.'),
    });
  }

  savePatient(): void {
    const req$ = this.editingId
      ? this.http.patch(API_ENDPOINTS.doctor.updatePatient(this.editingId), { ...this.patientForm, consentGiven: true })
      : this.http.post(API_ENDPOINTS.healthcare.patients, this.patientForm);
    this.runSave(req$, 'Patient saved.', 'patients');
  }

  updateApptStatus(a: any, status: string): void {
    this.runSave(this.http.patch(API_ENDPOINTS.doctor.appointmentUpdate(a.id), { status }), `Appointment marked ${status}.`, 'appointments');
  }

  openRescheduleModal(a: any): void {
    this.editingId = a.id;
    this.reschedForm = { scheduledDate: a.appointmentDate || '', slotLabel: a.timeSlot || '', reason: '' };
    this.activeModal = 'reschedule';
  }

  submitReschedule(): void {
    if (!this.editingId) return;
    this.runSave(this.http.patch(API_ENDPOINTS.doctor.appointmentUpdate(this.editingId), { status: 'Rescheduled', ...this.reschedForm }), 'Appointment rescheduled.', 'appointments');
  }

  editOpdVisit(v: any): void {
    this.editingId = v.id;
    this.opdForm = { patientId: v.patientId, chiefComplaint: v.chiefComplaint, vitals: v.vitals || '', diagnosis: v.diagnosis || '', treatmentNotes: v.treatmentNotes || '' };
    this.activeModal = 'opd';
  }

  saveOpdVisit(): void {
    const req$ = this.editingId
      ? this.http.patch(API_ENDPOINTS.doctor.opdVisit(this.editingId), this.opdForm)
      : this.http.post(API_ENDPOINTS.doctor.opdVisits, this.opdForm);
    this.runSave(req$, 'OPD visit saved.', 'opd');
  }

  completeOpdVisit(v: any): void {
    this.runSave(this.http.patch(API_ENDPOINTS.doctor.opdVisit(v.id), { status: 'Completed' }), 'OPD visit completed.', 'opd');
  }

  saveIpdNote(): void {
    this.runSave(this.http.post(API_ENDPOINTS.doctor.ipdNotes, this.ipdForm), 'IPD note / request saved.', 'ipd');
  }

  editConsultation(c: any): void {
    this.editingId = c.id;
    this.consultForm = { patientId: c.patientId, chiefComplaint: c.chiefComplaint, diagnosis: c.diagnosis || '', clinicalNotes: c.clinicalNotes || '', treatmentPlan: c.treatmentPlan || '' };
    this.activeModal = 'consultation';
  }

  saveConsultation(): void {
    const req$ = this.editingId
      ? this.http.patch(API_ENDPOINTS.doctor.consultation(this.editingId), this.consultForm)
      : this.http.post(API_ENDPOINTS.doctor.consultations, this.consultForm);
    this.runSave(req$, 'Consultation saved.', 'consultations');
  }

  completeConsultation(c: any): void {
    this.runSave(this.http.patch(API_ENDPOINTS.doctor.consultation(c.id), { status: 'Completed' }), 'Consultation completed.', 'consultations');
  }

  openRxForPatient(patientId: string): void {
    this.rxForm.patientId = patientId;
    this.activeModal = 'prescription';
  }

  openReferralForPatient(patientId: string): void {
    this.refForm.patientId = patientId;
    this.activeModal = 'referral';
  }

  addMedRow(): void { this.rxForm.medicines.push({ name: '', dosage: '500mg', frequency: '1-0-1', duration: '5 days' }); }
  removeMedRow(i: number): void { if (this.rxForm.medicines.length > 1) this.rxForm.medicines.splice(i, 1); }

  editDraftRx(rx: any): void {
    this.editingId = rx.id;
    this.rxForm = {
      patientId: rx.patientId,
      diagnosis: rx.diagnosis || '',
      status: rx.isFinalized ? 'FINALIZED' : 'DRAFT',
      medicines: (rx.medicines || []).length ? rx.medicines.map((m: any) => ({ ...m })) : [{ name: '', dosage: '500mg', frequency: '1-0-1', duration: '5 days' }],
    };
    this.activeModal = 'prescription';
  }

  savePrescription(): void {
    const req$ = this.editingId
      ? this.http.patch(API_ENDPOINTS.doctor.prescription(this.editingId), this.rxForm)
      : this.http.post(API_ENDPOINTS.doctor.prescriptions, this.rxForm);
    this.runSave(req$, 'Prescription saved.', 'prescriptions');
  }

  downloadRx(rx: any): void {
    const lines = [
      `${this.hospitalContext?.organizationName || 'Hospital'} - Prescription ${rx.rxNumber}`,
      `Patient: ${rx.patientName} (${rx.patientMrn})`,
      `Diagnosis: ${rx.diagnosis || '-'}`,
      `Status: ${rx.status}`,
      'Medicines:',
      ...(rx.medicines || []).map((m: any, i: number) => `${i + 1}. ${m.name} | ${m.dosage} | ${m.frequency} | ${m.duration}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rx.rxNumber || 'prescription'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  finalizeRx(rx: any): void {
    this.runSave(this.http.patch(API_ENDPOINTS.doctor.prescription(rx.id), { status: 'FINALIZED' }), 'Prescription finalized.', 'prescriptions');
  }

  viewRxDetail(rx: any): void { this.selectedRx = rx; this.activeModal = 'rxView'; }

  openReasonModal(type: 'amend' | 'cancel', rx: any): void {
    this.reasonActionType = type;
    this.selectedRx = rx;
    this.reasonForm = { reason: '' };
    this.activeModal = 'reason';
  }

  submitReasonAction(): void {
    if (!this.selectedRx) return;
    const url = this.reasonActionType === 'amend'
      ? API_ENDPOINTS.doctor.amendPrescription(this.selectedRx.id)
      : API_ENDPOINTS.doctor.cancelPrescription(this.selectedRx.id);
    this.runSave(this.http.post(url, { reason: this.reasonForm.reason, amendmentNotes: this.reasonForm.reason }), 'Audit action recorded.', 'prescriptions');
  }

  saveDocument(): void {
    this.runSave(this.http.post(API_ENDPOINTS.doctor.patientDocuments(this.docForm.patientId), this.docForm), 'Document uploaded.', 'medical-records');
  }

  saveLabOrder(): void {
    this.runSave(this.http.post(API_ENDPOINTS.healthcare.labOrders, this.labForm), 'Lab test ordered.', 'lab-reports');
  }

  saveReferral(): void {
    this.runSave(this.http.post(API_ENDPOINTS.doctor.referrals, this.refForm), 'Referral created.', 'referrals');
  }

  setReferralStatus(r: any, status: string): void {
    this.runSave(this.http.patch(API_ENDPOINTS.doctor.referral(r.id), { status }), `Referral marked ${status}.`, 'referrals');
  }

  saveFollowUp(): void {
    this.runSave(this.http.post(API_ENDPOINTS.doctor.followUps, this.followForm), 'Follow-up scheduled.', 'follow-ups');
  }

  rescheduleFollowUp(f: any): void {
    const newDate = window.prompt('Enter new follow-up date (YYYY-MM-DD):', f.followUpDate || '');
    if (!newDate) return;
    this.runSave(this.http.patch(API_ENDPOINTS.doctor.followUp(f.id), { followUpDate: newDate, status: 'Rescheduled' }), 'Follow-up rescheduled.', 'follow-ups');
  }

  completeFollowUp(f: any): void {
    this.runSave(this.http.patch(API_ENDPOINTS.doctor.followUp(f.id), { status: 'Completed' }), 'Follow-up completed.', 'follow-ups');
  }

  saveScheduleChange(): void {
    this.runSave(this.http.post(API_ENDPOINTS.doctor.dutyScheduleChange, this.schedForm), 'Schedule change requested.', 'duty-schedule');
  }

  saveLeave(): void {
    this.runSave(this.http.post(API_ENDPOINTS.doctor.leaves, this.leaveForm), 'Leave request submitted.', 'leaves');
  }

  cancelLeave(l: any): void {
    if (!window.confirm('Cancel this pending leave request?')) return;
    this.runSave(this.http.patch(API_ENDPOINTS.doctor.cancelLeave(l.id), {}), 'Leave cancelled.', 'leaves');
  }

  markNotificationRead(n: any): void {
    if (n.isRead) return;
    n.isRead = true;
    this.http.patch(`${API_ENDPOINTS.notifications}/${n.id}/read`, {}).subscribe();
  }

  loadReports(): void {
    this.http.get<any>(API_ENDPOINTS.doctor.reports(this.reportType)).subscribe({
      next: (r) => { this.reportData = r; this.cdr.markForCheck(); },
    });
  }

  saveProfile(): void {
    this.runSave(this.http.patch(API_ENDPOINTS.doctor.profile, this.profileForm), 'Profile & settings updated.', 'profile');
  }

  formatActivityLabel(action: string): string {
    return (action || '').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }

  printWindow(): void { window.print(); }

  private runSave(obs: any, msg: string, reloadTab: DoctorTab): void {
    if (this.saving) return;
    this.saving = true;
    obs.pipe(finalize(() => { this.saving = false; this.cdr.markForCheck(); })).subscribe({
      next: () => {
        this.closeModal();
        this.toast.success(msg);
        this.loadTab(reloadTab);
      },
      error: (err: any) => this.toast.error(err?.error?.message || 'Action failed.'),
    });
  }
}
