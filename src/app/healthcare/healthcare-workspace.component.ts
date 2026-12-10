import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { API_ENDPOINTS } from '../core/api-endpoints';
import { AuthService } from '../auth/services/auth.service';
import { HospitalMeetingsComponent } from './hospital-meetings.component';

export type HealthcareTab =
  | 'overview'
  | 'patients'
  | 'appointments'
  | 'clinical'
  | 'ipd'
  | 'ot'
  | 'pharmacy'
  | 'diagnostics'
  | 'billing'
  | 'payroll'
  | 'meetings'
  | 'support';

@Component({
  selector: 'app-healthcare-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule, HospitalMeetingsComponent],
  template: `
    <div class="mn-sa-workspace">
      @if (errorMsg) {
        <div class="mn-sa-toast is-danger">{{ errorMsg }}</div>
      }
      @if (successMsg) {
        <div class="mn-sa-toast">{{ successMsg }}</div>
      }

      <!-- OVERVIEW: Cards only -->
      @if (activeTab === 'overview' && overview) {
        <div class="mn-sa-kpi-grid">
          @if (showKpi('patients')) {
            <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="selectTab('patients')">
              <span>Registered Patients</span>
              <strong>{{ overview.stats.totalPatients }}</strong>
              <small class="is-blue">Hospital MRN directory</small>
            </div>
          }
          @if (showKpi('appointments')) {
            <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="selectTab('appointments')">
              <span>Today Appointments</span>
              <strong>{{ overview.stats.todayAppointments }}</strong>
              <small class="is-green">OPD &amp; online tokens</small>
            </div>
          }
          @if (showKpi('admissions')) {
            <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="selectTab('ipd')">
              <span>Active IPD / ICU Admissions</span>
              <strong>{{ overview.stats.activeAdmissions }}</strong>
              <small class="is-blue">Inpatient care</small>
            </div>
          }
          @if (showKpi('beds')) {
            <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="selectTab('ipd')">
              <span>Bed Occupancy</span>
              <strong>{{ overview.stats.occupiedBeds }} / {{ overview.stats.totalBeds }}</strong>
              <small class="is-orange">Occupied / total beds</small>
            </div>
          }
          @if (showKpi('diagnostics')) {
            <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="selectTab('diagnostics')">
              <span>Pending Lab / Radiology</span>
              <strong>{{ overview.stats.pendingLabs + overview.stats.pendingRadiology }}</strong>
              <small class="is-blue">Diagnostics queue</small>
            </div>
          }
          @if (showKpi('pharmacy')) {
            <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="selectTab('pharmacy')">
              <span>Pharmacy Alerts</span>
              <strong>{{ overview.stats.lowStockMedicines + overview.stats.expiringMedicines }}</strong>
              <small class="is-orange">Low stock &amp; near-expiry</small>
            </div>
          }
          @if (showKpi('ot')) {
            <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="selectTab('ot')">
              <span>Scheduled OT Surgeries</span>
              <strong>{{ overview.stats.scheduledSurgeries }}</strong>
              <small class="is-blue">Operation theatre</small>
            </div>
          }
          @if (showKpi('revenue')) {
            <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="selectTab('billing')">
              <span>Total Revenue Collected</span>
              <strong>₹{{ overview.stats.totalRevenue | number:'1.0-2' }}</strong>
              <small class="is-green">Hospital billing</small>
            </div>
          }
          @if (showKpi('todayCollections')) {
            <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="selectTab('billing')">
              <span>Today Collections</span>
              <strong>₹{{ (overview.stats.todayCollections || 0) | number:'1.0-2' }}</strong>
              <small class="is-blue">Cash + Online today</small>
            </div>
          }
          @if (showKpi('cash')) {
            <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="selectTab('billing')">
              <span>Cash Counter</span>
              <strong>₹{{ (overview.stats.cashCollections || 0) | number:'1.0-2' }}</strong>
              <small class="is-green">Recorded cash receipts</small>
            </div>
          }
          @if (showKpi('online')) {
            <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="selectTab('billing')">
              <span>Online / UPI / Card</span>
              <strong>₹{{ (overview.stats.onlineCollections || 0) | number:'1.0-2' }}</strong>
              <small class="is-blue">Verified digital payments</small>
            </div>
          }
          @if (showKpi('pendingBills')) {
            <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="selectTab('billing')">
              <span>Pending Bills</span>
              <strong>{{ overview.stats.unpaidBillsCount || 0 }} (₹{{ (overview.stats.pendingAmount || 0) | number:'1.0-0' }})</strong>
              <small class="is-orange">Outstanding invoices</small>
            </div>
          }
          @if (showKpi('bloodBank')) {
            <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="selectTab('support')">
              <span>Blood Bank Units</span>
              <strong>{{ overview.stats.bloodUnitsCount || 0 }}</strong>
              <small class="is-blue">Available blood stock</small>
            </div>
          }
          @if (showKpi('clinical')) {
            <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="selectTab('clinical')">
              <span>OPD / Emergency / ICU</span>
              <strong>Active</strong>
              <small class="is-blue">Clinical encounters &amp; triage</small>
            </div>
          }
        </div>

        @if (!isPatientRole()) {
          <div class="mn-sa-card" style="margin-top: 16px;">
            <div class="mn-sa-card-head">
              <div>
                <h3>Staff Leave &amp; Schedule Requests ({{ leaveRequests.length }})</h3>
                <p>Leave and duty schedule change requests submitted by Doctors and Nurses.</p>
              </div>
              <button type="button" class="mn-sa-btn-view" (click)="loadTabData('overview')">Refresh</button>
            </div>
            <div class="mn-sa-table-wrap">
              <table class="mn-sa-table">
                <thead><tr><th>Staff Name</th><th>Role</th><th>Request Type</th><th>Dates</th><th>Reason</th><th>Status</th>@if (!isOwnerRole()) { <th>Actions</th> }</tr></thead>
                <tbody>
                  @for (lr of leaveRequests; track lr.id) {
                    <tr>
                      <td><strong>{{ lr.staffName }}</strong><small>{{ lr.staffEmail }}</small></td>
                      <td><span class="mn-sa-cat-badge">{{ lr.staffRole }}</span></td>
                      <td>{{ lr.requestType }}</td>
                      <td>{{ lr.dates }}</td>
                      <td>{{ lr.reason }}</td>
                      <td><span class="mn-sa-status" [class.is-active]="lr.status === 'Approved'" [class.is-suspended]="lr.status === 'Rejected'">{{ lr.status }}</span></td>
                      @if (!isOwnerRole()) {
                        <td>
                          @if (lr.status === 'Pending') {
                            <button type="button" class="mn-sa-btn-view" (click)="updateLeaveRequest(lr, 'Approved')">Approve</button>
                            <button type="button" class="mn-sa-btn-suspend" (click)="updateLeaveRequest(lr, 'Rejected')">Reject</button>
                          }
                        </td>
                      }
                    </tr>
                  } @empty {
                    <tr><td colspan="7" class="mn-hw-empty">No staff leave or schedule requests submitted yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
          <app-hospital-meetings [canManage]="true" />
        }
      }

      @if (activeTab === 'meetings') {
        <app-hospital-meetings [canManage]="true" />
      }

      <!-- PATIENTS -->
      @if (activeTab === 'patients') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3>Patients &amp; MRN ({{ patients.length }})</h3>
              <p>Central hospital patient directory, contact details, blood group, and allergies.</p>
            </div>
            <div class="mn-sa-controls">
              <input type="search" class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search MRN, name, phone..." />
              @if (canCreatePatient()) {
                <button type="button" class="mn-sa-save-btn" (click)="openPatientModal()">+ Register Patient</button>
              }
            </div>
          </div>
          @if (showForm) {
            <div class="mn-hw-modal-backdrop" (click)="closeModals()">
              <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
                <div class="mn-hw-receipt-head">
                  <div><span class="mn-sa-cat-badge">PATIENT REGISTRATION</span><h3>Register New Patient &amp; Book OPD</h3></div>
                  <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
                </div>
                <form class="mn-hw-form mn-hw-form-modal" (ngSubmit)="createPatient()">
                  <div class="mn-hw-section-title">1. Patient Details</div>
                  <div class="mn-hw-field">
                    <label>Full Name *</label>
                    <input class="mn-sa-input" [(ngModel)]="patientForm.fullName" name="fullName" placeholder="e.g. Rahul Sharma" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Mobile Number *</label>
                    <input class="mn-sa-input" [(ngModel)]="patientForm.phone" name="phone" placeholder="10-digit mobile" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Gender</label>
                    <select class="mn-sa-input" [(ngModel)]="patientForm.gender" name="gender">
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <div class="mn-hw-field">
                    <label>Blood Group</label>
                    <input class="mn-sa-input" [(ngModel)]="patientForm.bloodGroup" name="bloodGroup" placeholder="e.g. O+" />
                  </div>
                  <div class="mn-hw-field">
                    <label>Allergies</label>
                    <input class="mn-sa-input" [(ngModel)]="patientForm.allergies" name="allergies" placeholder="None / Penicillin..." />
                  </div>
                  <div class="mn-hw-field">
                    <label>Insurance / TPA</label>
                    <input class="mn-sa-input" [(ngModel)]="patientForm.insuranceProvider" name="ins" placeholder="Provider name (optional)" />
                  </div>

                  <label class="mn-hw-toggle-card">
                    <input type="checkbox" [(ngModel)]="bookNowWithRegistration" name="bookNowWithRegistration" />
                    <div>
                      <strong>Book Appointment Token &amp; Collect Fee Now</strong>
                      <span>Generate OPD token and receipt immediately after registration</span>
                    </div>
                  </label>

                  @if (bookNowWithRegistration) {
                    <div class="mn-hw-section-title">2. OPD Appointment &amp; Payment</div>
                    <div class="mn-hw-field">
                      <label>Department</label>
                      <select class="mn-sa-input" [(ngModel)]="apptForm.department" name="regDept">
                        @for (dept of departments; track dept) {
                          <option [value]="dept">{{ dept }}</option>
                        }
                      </select>
                    </div>
                    <div class="mn-hw-field">
                      <label>Doctor *</label>
                      @if (doctors.length) {
                        <select class="mn-sa-input" [(ngModel)]="apptForm.doctorName" name="regDoc" (ngModelChange)="onDoctorSelect($event)" required>
                          <option value="">Select Doctor *</option>
                          @for (d of doctors; track d.id) {
                            <option [value]="d.fullName">Dr. {{ d.fullName }} ({{ d.department }}) - ₹{{ d.consultationFee }}</option>
                          }
                        </select>
                      } @else {
                        <input class="mn-sa-input" [(ngModel)]="apptForm.doctorName" name="regDoc" (ngModelChange)="loadAvailableSlots()" placeholder="Doctor Name *" required />
                      }
                    </div>
                    <div class="mn-hw-field">
                      <label>Appointment Date *</label>
                      <input class="mn-sa-input" type="date" [(ngModel)]="apptForm.appointmentDate" name="regDate" (ngModelChange)="loadAvailableSlots()" required />
                    </div>
                    <div class="mn-hw-field">
                      <label>Chief Complaint / Symptoms</label>
                      <input class="mn-sa-input" [(ngModel)]="apptForm.chiefComplaint" name="regComplaint" placeholder="e.g. Fever, Headache" />
                    </div>
                    <div class="mn-hw-field">
                      <label>Visit Type</label>
                      <select class="mn-sa-input" [(ngModel)]="apptForm.visitType" name="regVisitType">
                        <option value="OPD">OPD Consultation</option>
                        <option value="WALK_IN">Walk-in (Direct Queue)</option>
                        <option value="FOLLOW_UP">Follow Up</option>
                      </select>
                    </div>
                    <div class="mn-hw-field">
                      <label>Payment Mode</label>
                      <select class="mn-sa-input" [(ngModel)]="apptForm.paymentMode" name="regPayMode">
                        <option value="CASH">Cash Payment (Counter Receipt)</option>
                        <option value="ONLINE">Online Payment</option>
                        <option value="UPI">UPI</option>
                        <option value="CARD">Card</option>
                        <option value="NET_BANKING">Net Banking</option>
                      </select>
                    </div>
                    @if (apptForm.paymentMode !== 'CASH') {
                      <div class="mn-hw-field" style="grid-column: 1 / -1;">
                        <label>Transaction / Gateway Ref *</label>
                        <input class="mn-sa-input" [(ngModel)]="apptForm.gatewayReference" name="regGwRef" placeholder="Enter transaction / UTR reference *" required />
                      </div>
                    }
                    <div class="mn-hw-slots-wrap">
                      <div class="mn-hw-slots-head">
                        <div class="mn-hw-slots-label">
                          Select Time Slot
                          <span class="mn-hw-slot-selected-pill">{{ apptForm.timeSlot || 'None' }}</span>
                        </div>
                        <span class="mn-hw-fee-pill">Consultation Fee: ₹{{ apptForm.consultationFee }}</span>
                      </div>
                      <div class="mn-hw-slots-grid">
                        @for (s of availableSlots; track s.time) {
                          <button
                            type="button"
                            class="mn-hw-slot-chip"
                            [class.selected]="apptForm.timeSlot === s.time"
                            [class.booked]="!s.available"
                            [disabled]="!s.available"
                            (click)="apptForm.timeSlot = s.time"
                          >
                            {{ s.time }}{{ s.available ? '' : ' (Booked)' }}
                          </button>
                        }
                      </div>
                    </div>
                  }
                  <div class="mn-hw-form-actions">
                    <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Cancel</button>
                    <button class="mn-sa-save-btn" type="submit" [disabled]="saving || (bookNowWithRegistration && (!apptForm.doctorName.trim() || !apptForm.timeSlot))">
                      {{ saving ? 'Processing...' : (bookNowWithRegistration ? 'Register, Book Token & Collect ₹' + apptForm.consultationFee : 'Save Patient') }}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          }
          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead>
                <tr><th>MRN</th><th>Patient Name</th><th>Gender</th><th>Phone</th><th>Blood</th><th>Type</th><th>Status</th></tr>
              </thead>
              <tbody>
                @for (p of pagedRows(patients); track p.id) {
                  <tr>
                    <td><code>{{ p.mrn }}</code></td>
                    <td><strong>{{ p.fullName }}</strong></td>
                    <td>{{ p.gender }}</td>
                    <td>{{ p.phone }}</td>
                    <td>{{ p.bloodGroup || '-' }}</td>
                    <td>{{ p.patientType }}</td>
                    <td><span class="mn-sa-status is-active">{{ p.status }}</span></td>
                  </tr>
                } @empty {
                  <tr><td colspan="7" class="mn-hw-empty">No patients registered yet.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <h4 style="margin: 22px 0 10px;">Staff Leave &amp; Schedule Requests ({{ leaveRequests.length }})</h4>
          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead><tr><th>Staff Name</th><th>Role</th><th>Request Type</th><th>Dates</th><th>Reason</th><th>Status</th>@if (!isOwnerRole()) { <th>Actions</th> }</tr></thead>
              <tbody>
                @for (lr of leaveRequests; track lr.id) {
                  <tr>
                    <td><strong>{{ lr.staffName }}</strong><small>{{ lr.staffEmail }}</small></td>
                    <td><span class="mn-sa-cat-badge">{{ lr.staffRole }}</span></td>
                    <td>{{ lr.requestType }}</td>
                    <td>{{ lr.dates }}</td>
                    <td>{{ lr.reason }}</td>
                    <td><span class="mn-sa-status is-active">{{ lr.status }}</span></td>
                    @if (!isOwnerRole()) {
                      <td style="white-space:nowrap;">
                        @if (lr.status === 'Pending') {
                          <button type="button" class="mn-sa-btn-view" (click)="updateLeaveRequest(lr, 'Approved')">Approve</button>
                          <button type="button" class="mn-sa-btn-suspend" (click)="updateLeaveRequest(lr, 'Rejected')">Reject</button>
                        }
                      </td>
                    }
                  </tr>
                } @empty {
                  <tr><td colspan="7" class="mn-hw-empty">No staff leave or schedule requests submitted yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      @if (activeTab === 'payroll') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3>Employee Payroll Approvals ({{ (payrollData?.payrolls || []).length }})</h3>
              <p>Hospital Admin final approval authority for salary runs, bonuses, adjustments, and payroll rules.</p>
            </div>
            <div class="mn-sa-controls">
              <button type="button" class="mn-sa-btn-view" (click)="loadTabData('payroll')">Refresh</button>
            </div>
          </div>

          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead>
                <tr><th>Payroll #</th><th>Employee</th><th>Month</th><th>Gross</th><th>Deductions</th><th>Net Salary</th><th>Status</th><th>Admin Actions</th></tr>
              </thead>
              <tbody>
                @for (p of payrollData?.payrolls || []; track p.id) {
                  <tr>
                    <td><code>{{ p.payrollNo }}</code></td>
                    <td><strong>{{ p.employeeName }}</strong><div style="font-size:11.5px;color:#64748b;">{{ p.roleName }} &bull; {{ p.department }}</div></td>
                    <td>{{ p.month }}</td>
                    <td>₹{{ p.grossSalary }}</td>
                    <td>₹{{ p.deductionsTotal }}</td>
                    <td><strong>₹{{ p.netSalary }}</strong></td>
                    <td>
                      <span class="mn-sa-cat-badge">{{ p.status }}</span>
                      @if (p.rejectionReason) { <div style="font-size:11px;color:#dc2626;">{{ p.rejectionReason }}</div> }
                    </td>
                    <td style="display:flex;gap:6px;flex-wrap:wrap;">
                      @if (!isOwnerRole() && p.status === 'Pending Approval') {
                        <button type="button" class="mn-sa-btn-view" (click)="decidePayroll(p, 'Approved')">Approve</button>
                        <button type="button" class="mn-sa-btn-suspend" (click)="decidePayroll(p, 'Rejected')">Reject</button>
                      }
                      @if (!isOwnerRole() && (p.status === 'Approved' || p.status === 'Payment Pending')) {
                        <button type="button" class="mn-sa-btn-view" (click)="adjustPayroll(p)">Adjust</button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="8" class="mn-hw-empty">No payroll submissions waiting for approval.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <h4 style="margin: 22px 0 10px;">Pending Bonus &amp; Incentive Approvals ({{ pendingBonuses().length }})</h4>
          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead><tr><th>Employee</th><th>Month</th><th>Category</th><th>Amount</th><th>Description</th><th>Action</th></tr></thead>
              <tbody>
                @for (b of pendingBonuses(); track b.id) {
                  <tr>
                    <td><strong>{{ b.employeeName }}</strong></td><td>{{ b.month }}</td><td>{{ b.category }}</td>
                    <td><strong>₹{{ b.amount }}</strong></td><td>{{ b.description || '—' }}</td>
                    @if (!isOwnerRole()) {
                      <td style="display:flex;gap:6px;">
                        <button type="button" class="mn-sa-btn-view" (click)="decideBonus(b, 'Approved')">Approve</button>
                        <button type="button" class="mn-sa-btn-suspend" (click)="decideBonus(b, 'Rejected')">Reject</button>
                      </td>
                    }
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="mn-hw-empty">No pending bonus approvals.</td></tr>
                }
              </tbody>
            </table>
          </div>

          @if (!isOwnerRole()) {
            <h4 style="margin: 22px 0 10px;">Configure Hospital Payroll Rules &amp; Permissions</h4>
            <form class="mn-hw-form" (ngSubmit)="savePayrollRules()">
              <input type="number" class="mn-sa-input" [(ngModel)]="payrollRulesForm.workingDaysPerMonth" name="prWd" placeholder="Working Days/Month" />
              <input type="number" class="mn-sa-input" [(ngModel)]="payrollRulesForm.defaultPfPercent" name="prPf" placeholder="Default PF %" />
              <input type="number" class="mn-sa-input" [(ngModel)]="payrollRulesForm.defaultProfessionalTax" name="prPt" placeholder="Default Professional Tax (₹)" />
              <input type="number" class="mn-sa-input" [(ngModel)]="payrollRulesForm.overtimeHourlyRate" name="prOt" placeholder="Overtime Hourly Rate (₹)" />
              <label style="display:flex;align-items:center;gap:8px;font-size:13px;">
                <input type="checkbox" [(ngModel)]="payrollRulesForm.allowAccountantRecordPayment" name="prPayPerm" />
                Allow Accountant to Record Salary Payments
              </label>
              <button type="submit" class="mn-sa-save-btn">Save Payroll Rules</button>
            </form>
          }
        </div>
      }

      <!-- APPOINTMENTS -->
      @if (activeTab === 'appointments') {
        <div class="mn-sa-card">
          @if (apptSettings) {
            <div class="mn-hw-limit-bar">
              <div>
                <strong>Daily Token Quota ({{ apptSettings.date }}):</strong>
                <span> {{ apptSettings.todayBookedCount }} / {{ apptSettings.dailyTokenLimit }} booked</span>
                &bull;
                <span>{{ apptSettings.todayRemaining }} remaining</span>
                &bull;
                <span>Max {{ apptSettings.maxPatientBookingsPerDay }} token(s)/patient/day</span>
              </div>
              @if (canManageTokenLimits()) {
                <div class="mn-hw-limit-edit">
                  <label>Daily Cap:
                    <input class="mn-sa-input mn-hw-num" type="number" min="1" max="2000" [(ngModel)]="limitForm.dailyTokenLimit" />
                  </label>
                  <label>Per Patient/Day:
                    <input class="mn-sa-input mn-hw-num" type="number" min="1" max="10" [(ngModel)]="limitForm.maxPatientBookingsPerDay" />
                  </label>
                  <button class="mn-sa-btn-view" type="button" (click)="saveTokenLimits()">Save Limit</button>
                </div>
              }
            </div>
          }
          <div class="mn-sa-card-head">
            <div>
              <h3>Appointments &amp; OPD Queue ({{ appointments.length }})</h3>
              <p>Token scheduling, counter &amp; online bookings, check-in queue, and consultation receipts.</p>
            </div>
            <div class="mn-sa-controls">
              <input type="search" class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search token, patient, doctor..." />
              @if (!isOwnerRole()) {
                <button type="button" class="mn-sa-save-btn" (click)="openApptForm()">
                  {{ isPatientRole() ? '+ Book My Token' : '+ Book Patient Token' }}
                </button>
              }
            </div>
          </div>
        @if (showForm) {
          <div class="mn-hw-modal-backdrop" (click)="closeModals()">
            <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
              <div class="mn-hw-receipt-head">
                <div><span class="mn-sa-cat-badge">OPD &amp; TOKEN BOOKING</span><h3>{{ isPatientRole() ? 'Book My Appointment Token' : 'Book Patient Appointment' }}</h3></div>
                <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
              </div>
              <form class="mn-hw-form mn-hw-appt-form" (ngSubmit)="createAppointment()">
            @if (!isPatientRole()) {
              <input
                class="mn-sa-input"
                [(ngModel)]="apptPatientSearch"
                name="apptPatientSearch"
                placeholder="Search patient by mobile, MRN, or name..."
              />
              <select class="mn-sa-input" [(ngModel)]="apptForm.patientId" name="patientId" required>
                <option value="">Select Patient *</option>
                @for (p of filteredPatients(); track p.id) {
                  <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }} ({{ p.phone }})</option>
                }
              </select>
            }
            <select class="mn-sa-input" [(ngModel)]="apptForm.department" name="department">
              @for (dept of departments; track dept) {
                <option [value]="dept">{{ dept }}</option>
              }
            </select>
            @if (doctors.length) {
              <select class="mn-sa-input" [(ngModel)]="apptForm.doctorName" name="doctorName" (ngModelChange)="onDoctorSelect($event)" required>
                <option value="">Select Doctor *</option>
                @for (d of doctors; track d.id) {
                  <option [value]="d.fullName">Dr. {{ d.fullName }} ({{ d.department }}) - ₹{{ d.consultationFee }}</option>
                }
              </select>
            } @else {
              <input class="mn-sa-input" [(ngModel)]="apptForm.doctorName" name="doctorName" (ngModelChange)="loadAvailableSlots()" placeholder="Doctor Name *" required />
            }
            <input class="mn-sa-input" type="date" [(ngModel)]="apptForm.appointmentDate" name="appointmentDate" (ngModelChange)="loadAvailableSlots()" required />
            <input class="mn-sa-input" [(ngModel)]="apptForm.chiefComplaint" name="chiefComplaint" placeholder="Chief Complaint / Symptoms (e.g. Fever)" />
            @if (!isPatientRole()) {
              <select class="mn-sa-input" [(ngModel)]="apptForm.visitType" name="visitType">
                <option value="OPD">OPD Consultation</option>
                <option value="FOLLOW_UP">Follow Up</option>
                <option value="WALK_IN">Walk-in (Direct Queue)</option>
                <option value="ONLINE">Online Booking</option>
              </select>
              <select class="mn-sa-input" [(ngModel)]="apptForm.paymentMode" name="paymentMode">
                <option value="CASH">Cash Payment (Counter Receipt)</option>
                <option value="ONLINE">Online Payment</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="NET_BANKING">Net Banking</option>
              </select>
            } @else {
              <select class="mn-sa-input" [(ngModel)]="apptForm.paymentMode" name="paymentMode">
                <option value="ONLINE">Online Payment (UPI / Card / NetBanking)</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="NET_BANKING">Net Banking</option>
              </select>
            }
            @if (apptForm.paymentMode !== 'CASH') {
              <input class="mn-sa-input" [(ngModel)]="apptForm.gatewayReference" name="gatewayReference" placeholder="Online Payment Transaction / Gateway Ref *" [required]="isPatientRole()" />
            }
            <div class="mn-hw-slots-wrap">
              <div class="mn-hw-slots-head">
                <div class="mn-hw-slots-label">
                  Select Time Slot
                  <span class="mn-hw-slot-selected-pill">{{ apptForm.timeSlot || 'None' }}</span>
                </div>
                <span class="mn-hw-fee-pill">Consultation Fee: ₹{{ apptForm.consultationFee }}</span>
              </div>
              <div class="mn-hw-slots-grid">
                @for (s of availableSlots; track s.time) {
                  <button
                    type="button"
                    class="mn-hw-slot-chip"
                    [class.selected]="apptForm.timeSlot === s.time"
                    [class.booked]="!s.available"
                    [disabled]="!s.available"
                    (click)="apptForm.timeSlot = s.time"
                  >
                    {{ s.time }}{{ s.available ? '' : ' (Booked)' }}
                  </button>
                }
              </div>
            </div>
            <button class="mn-sa-save-btn" type="submit" [disabled]="saving || !apptForm.timeSlot || !apptForm.doctorName.trim() || (!isPatientRole() && !apptForm.patientId)">
              {{ saving ? 'Booking...' : 'Confirm & Generate Token' }}
            </button>
              </form>
            </div>
          </div>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead>
              <tr><th>Token #</th><th>Patient</th><th>Doctor &amp; Dept</th><th>Date &amp; Slot</th><th>Fee &amp; Payment</th><th>Complaint</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              @for (a of pagedRows(appointments); track a.id) {
                <tr>
                  <td><strong>#{{ a.tokenNumber }}</strong></td>
                  <td>{{ a.patient?.fullName }} ({{ a.patient?.mrn }})</td>
                  <td>{{ a.doctorName }} <small>{{ a.department }}</small></td>
                  <td>{{ a.appointmentDate }} {{ a.timeSlot }}</td>
                  <td>
                    ₹{{ a.consultationFee || 0 }}
                    <small>{{ a.paymentMode || 'OPD' }} &bull; {{ a.paymentStatus || 'PAID' }}</small>
                  </td>
                  <td>{{ a.chiefComplaint || '-' }}</td>
                  <td><span class="mn-sa-status is-active">{{ a.status }}</span></td>
                  <td>
                    @if (a.receiptNumber) {
                      <button class="mn-sa-btn-view" (click)="openAppointmentReceipt(a)">Receipt</button>
                    }
                    @if (!isPatientRole()) {
                      @if (a.status === 'BOOKED') {
                        <button class="mn-sa-btn-view" (click)="updateApptStatus(a.id, 'CHECKED_IN')">Check In</button>
                      }
                      @if (a.status === 'CHECKED_IN') {
                        <button class="mn-sa-btn-view" (click)="updateApptStatus(a.id, 'IN_CONSULTATION')">Consult</button>
                      }
                      @if (a.status === 'BOOKED' || a.status === 'CHECKED_IN' || a.status === 'IN_CONSULTATION') {
                        <button class="mn-sa-btn-view" (click)="updateApptStatus(a.id, 'COMPLETED')">Complete</button>
                      }
                    }
                    @if (a.status === 'BOOKED') {
                      <button class="mn-sa-btn-view" (click)="updateApptStatus(a.id, 'CANCELLED')">Cancel</button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="8" class="mn-hw-empty">No appointments found.</td></tr>
              }
            </tbody>
          </table>
        </div>
        </div>
      }

      <!-- CLINICAL / OPD / EMERGENCY / ICU -->
      @if (activeTab === 'clinical') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3>Clinical Encounters &amp; Prescriptions ({{ clinicalRecords.length }})</h3>
              <p>OPD consultations, emergency triage, ICU rounds, diagnosis, and vitals.</p>
            </div>
            <div class="mn-sa-controls">
              <input type="search" class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search encounter, diagnosis, patient..." />
              @if (canWriteClinical()) {
                <button type="button" class="mn-sa-save-btn" (click)="openClinicalForm()">+ New Clinical / Emergency Record</button>
              }
            </div>
          </div>
        @if (showForm) {
          <div class="mn-hw-modal-backdrop" (click)="closeModals()">
            <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
              <div class="mn-hw-receipt-head">
                <div><span class="mn-sa-cat-badge">CLINICAL ENCOUNTER</span><h3>New Clinical / Emergency Record</h3></div>
                <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
              </div>
              <form class="mn-hw-form" (ngSubmit)="createClinicalRecord()">
            <select class="mn-sa-input" [(ngModel)]="clinicalForm.patientId" name="patientId" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <select class="mn-sa-input" [(ngModel)]="clinicalForm.encounterType" name="encounterType">
              <option value="OPD">OPD Consultation</option>
              <option value="EMERGENCY">Emergency / Casualty</option>
              <option value="ICU">ICU Critical Care</option>
              <option value="IPD">IPD Ward Round</option>
            </select>
            <select class="mn-sa-input" [(ngModel)]="clinicalForm.triagePriority" name="triage">
              <option value="">Normal Priority</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
            <input class="mn-sa-input" [(ngModel)]="clinicalForm.chiefComplaint" name="cc" placeholder="Symptoms / Chief Complaint" />
            <input class="mn-sa-input" [(ngModel)]="clinicalForm.diagnosis" name="dx" placeholder="Diagnosis" />
            <input class="mn-sa-input" [(ngModel)]="clinicalForm.vitalsText" name="vitals" placeholder="BP / Vitals (e.g. 120/80)" />
            <button class="mn-sa-save-btn" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save Encounter' }}</button>
              </form>
            </div>
          </div>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead>
              <tr><th>Patient</th><th>Encounter</th><th>Triage</th><th>Symptoms</th><th>Diagnosis</th><th>BP / Vitals</th></tr>
            </thead>
            <tbody>
              @for (c of pagedRows(clinicalRecords); track c.id) {
                <tr>
                  <td>{{ c.patient?.fullName }} ({{ c.patient?.mrn }})</td>
                  <td><span class="mn-sa-status is-active">{{ c.visitMode }}</span></td>
                  <td>{{ c.triagePriority || '-' }}</td>
                  <td>{{ c.symptoms || c.chiefComplaint || '-' }}</td>
                  <td>{{ c.diagnosis || '-' }}</td>
                  <td>{{ c.bp || c.vitals?.summary || '-' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="mn-hw-empty">No clinical encounters recorded.</td></tr>
              }
            </tbody>
          </table>
        </div>
        </div>
      }

      <!-- IPD & WARDS -->
      @if (activeTab === 'ipd') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3>IPD Admissions &amp; Ward Beds ({{ admissions.length }})</h3>
              <p>Ward &amp; ICU bed allocation, active inpatient admissions, and discharges.</p>
            </div>
            <div class="mn-sa-controls">
              <input type="search" class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search admission no, ward, patient..." />
              @if (canManageBeds()) {
                <button type="button" class="mn-sa-btn-view" (click)="openBedModal()">+ Add Bed</button>
              }
              @if (canAdmitPatient()) {
                <button type="button" class="mn-sa-save-btn" (click)="openAdmitModal()">+ Admit Patient</button>
              }
            </div>
          </div>
        @if (showBedForm) {
          <div class="mn-hw-modal-backdrop" (click)="closeModals()">
            <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
              <div class="mn-hw-receipt-head">
                <div><span class="mn-sa-cat-badge">WARD &amp; BED SETUP</span><h3>Add Ward / ICU Bed</h3></div>
                <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
              </div>
              <form class="mn-hw-form" (ngSubmit)="createBed()">
            <input class="mn-sa-input" [(ngModel)]="bedForm.wardName" name="ward" placeholder="Ward Name (e.g. ICU / General) *" required />
            <input class="mn-sa-input" [(ngModel)]="bedForm.roomNumber" name="room" placeholder="Room No *" required />
            <input class="mn-sa-input" [(ngModel)]="bedForm.bedNumber" name="bed" placeholder="Bed No *" required />
            <select class="mn-sa-input" [(ngModel)]="bedForm.bedType" name="bedType">
              <option value="GENERAL">General</option>
              <option value="SEMI_PRIVATE">Semi-Private</option>
              <option value="PRIVATE">Private</option>
              <option value="ICU">ICU</option>
              <option value="NICU">NICU</option>
              <option value="OT_RECOVERY">OT Recovery</option>
            </select>
            <input class="mn-sa-input" type="number" [(ngModel)]="bedForm.dailyCharge" name="charge" placeholder="Daily Charge" />
            <button class="mn-sa-save-btn" type="submit">Save Bed</button>
              </form>
            </div>
          </div>
        }
        @if (showForm) {
          <div class="mn-hw-modal-backdrop" (click)="closeModals()">
            <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
              <div class="mn-hw-receipt-head">
                <div><span class="mn-sa-cat-badge">IPD ADMISSION</span><h3>Admit Patient to Ward / ICU</h3></div>
                <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
              </div>
              <form class="mn-hw-form" (ngSubmit)="admitPatient()">
            <select class="mn-sa-input" [(ngModel)]="admitForm.patientId" name="patientId" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <select class="mn-sa-input" [(ngModel)]="admitForm.bedId" name="bedId">
              <option value="">Select Available Bed</option>
              @for (b of availableBeds(); track b.id) {
                <option [value]="b.id">{{ b.wardName }} - Bed {{ b.bedNumber }} ({{ b.bedType }})</option>
              }
            </select>
            <input class="mn-sa-input" [(ngModel)]="admitForm.attendingDoctor" name="doc" placeholder="Attending Doctor *" required />
            <input class="mn-sa-input" [(ngModel)]="admitForm.reason" name="reason" placeholder="Admission Reason" />
            <button class="mn-sa-save-btn" type="submit">Confirm Admission</button>
              </form>
            </div>
          </div>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead>
              <tr><th>Admission #</th><th>Patient</th><th>Ward / Bed</th><th>Attending Doctor</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              @for (adm of pagedRows(admissions); track adm.id) {
                <tr>
                  <td><code>{{ adm.admissionNumber }}</code></td>
                  <td>{{ adm.patient?.fullName }}</td>
                  <td>{{ adm.bed ? (adm.bed.wardName + ' / ' + adm.bed.bedNumber) : 'Unassigned' }}</td>
                  <td>{{ adm.attendingDoctor }}</td>
                  <td><span class="mn-sa-status is-active">{{ adm.status }}</span></td>
                  <td>
                    @if (adm.status === 'ADMITTED' && canDischarge()) {
                      <button class="mn-sa-btn-view" (click)="discharge(adm.id)">Discharge</button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="mn-hw-empty">No admissions recorded.</td></tr>
              }
            </tbody>
          </table>
        </div>
        </div>
      }

      <!-- OT SURGERIES -->
      @if (activeTab === 'ot') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3>Operation Theatre Schedule ({{ surgeries.length }})</h3>
              <p>Surgical procedures, OT room allocations, and surgeon schedules.</p>
            </div>
            <div class="mn-sa-controls">
              <input type="search" class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search procedure, OT room, surgeon..." />
              @if (!isOwnerRole()) {
                <button type="button" class="mn-sa-save-btn" (click)="openOtForm()">+ Schedule Surgery</button>
              }
            </div>
          </div>
        @if (showForm) {
          <div class="mn-hw-modal-backdrop" (click)="closeModals()">
            <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
              <div class="mn-hw-receipt-head">
                <div><span class="mn-sa-cat-badge">OPERATION THEATRE</span><h3>Schedule Surgery</h3></div>
                <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
              </div>
              <form class="mn-hw-form" (ngSubmit)="createSurgery()">
            <select class="mn-sa-input" [(ngModel)]="otForm.patientId" name="patientId" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <input class="mn-sa-input" [(ngModel)]="otForm.otRoom" name="otRoom" placeholder="OT Room *" required />
            <input class="mn-sa-input" [(ngModel)]="otForm.procedureName" name="proc" placeholder="Procedure Name *" required />
            <input class="mn-sa-input" [(ngModel)]="otForm.surgeonName" name="surgeon" placeholder="Surgeon *" required />
            <input class="mn-sa-input" type="datetime-local" [(ngModel)]="otForm.scheduledAt" name="scheduledAt" required />
            <button class="mn-sa-save-btn" type="submit">Schedule OT</button>
              </form>
            </div>
          </div>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>OT Room</th><th>Procedure</th><th>Patient</th><th>Surgeon</th><th>Scheduled</th><th>Status</th></tr></thead>
            <tbody>
              @for (s of pagedRows(surgeries); track s.id) {
                <tr>
                  <td>{{ s.otRoom }}</td>
                  <td><strong>{{ s.procedureName }}</strong></td>
                  <td>{{ s.patient?.fullName }}</td>
                  <td>{{ s.surgeonName }}</td>
                  <td>{{ s.scheduledAt | date:'medium' }}</td>
                  <td><span class="mn-sa-status is-active">{{ s.status }}</span></td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="mn-hw-empty">No surgeries scheduled.</td></tr>
              }
            </tbody>
          </table>
        </div>
        </div>
      }

      <!-- PHARMACY (FEFO) -->
      @if (activeTab === 'pharmacy') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3>Pharmacy Inventory (FEFO) ({{ medicines.length }})</h3>
              <p>Batch expiry tracking, stock alerts, and patient dispensing with automatic billing.</p>
            </div>
            <div class="mn-sa-controls">
              <input type="search" class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search medicine, generic, batch..." />
              @if (canManagePharmacy()) {
                <button type="button" class="mn-sa-btn-view" (click)="openDispenseModal()">Dispense Medicine (FEFO)</button>
                <button type="button" class="mn-sa-save-btn" (click)="showForm = !showForm">+ Add Medicine Batch</button>
              }
            </div>
          </div>
        @if (showForm) {
          <div class="mn-hw-modal-backdrop" (click)="closeModals()">
            <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
              <div class="mn-hw-receipt-head">
                <div><span class="mn-sa-cat-badge">PHARMACY INVENTORY</span><h3>Add Medicine Batch (FEFO)</h3></div>
                <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
              </div>
              <form class="mn-hw-form" (ngSubmit)="createMedicine()">
            <input class="mn-sa-input" [(ngModel)]="medForm.name" name="name" placeholder="Medicine Name *" required />
            <input class="mn-sa-input" [(ngModel)]="medForm.genericName" name="generic" placeholder="Generic Name" />
            <input class="mn-sa-input" [(ngModel)]="medForm.batchNumber" name="batch" placeholder="Batch Number *" required />
            <input class="mn-sa-input" type="date" [(ngModel)]="medForm.expiryDate" name="expiry" required />
            <input class="mn-sa-input" type="number" [(ngModel)]="medForm.purchasePrice" name="purchasePrice" placeholder="Purchase Price" min="0" />
            <input class="mn-sa-input" type="number" [(ngModel)]="medForm.sellingPrice" name="price" placeholder="Selling Price *" required />
            <input class="mn-sa-input" type="number" [(ngModel)]="medForm.stockQty" name="qty" placeholder="Stock Qty *" required />
            <button class="mn-sa-save-btn" type="submit">Add Batch</button>
              </form>
            </div>
          </div>
        }
        @if (showDispenseForm) {
          <div class="mn-hw-modal-backdrop" (click)="closeModals()">
            <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
              <div class="mn-hw-receipt-head">
                <div><span class="mn-sa-cat-badge">PHARMACY DISPENSE</span><h3>Dispense Medicine (FEFO)</h3></div>
                <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
              </div>
              <form class="mn-hw-form" (ngSubmit)="dispenseMedicine()">
            <select class="mn-sa-input" [(ngModel)]="dispenseForm.patientId" name="dpPat" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <select class="mn-sa-input" [(ngModel)]="dispenseForm.medicineId" name="dpMed" required>
              <option value="">Select Batch (FEFO sorted) *</option>
              @for (m of medicines; track m.id) {
                <option [value]="m.id">{{ m.name }} | Batch {{ m.batchNumber }} | Exp {{ m.expiryDate }} | Stock {{ m.stockQty }}</option>
              }
            </select>
            <input class="mn-sa-input" type="number" min="1" [(ngModel)]="dispenseForm.quantity" name="dpQty" placeholder="Qty" required />
            <button class="mn-sa-save-btn" type="submit">Dispense &amp; Bill</button>
              </form>
            </div>
          </div>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Medicine</th><th>Batch</th><th>Expiry Date</th><th>Price</th><th>Stock</th></tr></thead>
            <tbody>
              @for (m of pagedRows(medicines); track m.id) {
                <tr>
                  <td><strong>{{ m.name }}</strong> <small>{{ m.genericName }}</small></td>
                  <td><code>{{ m.batchNumber }}</code></td>
                  <td>{{ m.expiryDate }}</td>
                  <td>₹{{ m.sellingPrice }}</td>
                  <td>{{ m.stockQty }}</td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="mn-hw-empty">No medicines in pharmacy inventory.</td></tr>
              }
            </tbody>
          </table>
        </div>
        </div>
      }

      <!-- LAB & RADIOLOGY -->
      @if (activeTab === 'diagnostics') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3>Laboratory &amp; Radiology ({{ labOrders.length }})</h3>
              <p>Diagnostic orders, sample collection status, and published test results.</p>
            </div>
            <div class="mn-sa-controls">
              <input type="search" class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search test, modality, patient..." />
              @if (canOrderLab()) {
                <button type="button" class="mn-sa-save-btn" (click)="openLabModal()">+ Order Lab Test</button>
              }
            </div>
          </div>
        @if (showForm) {
          <div class="mn-hw-modal-backdrop" (click)="closeModals()">
            <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
              <div class="mn-hw-receipt-head">
                <div><span class="mn-sa-cat-badge">DIAGNOSTICS (LIS)</span><h3>Order Laboratory Test</h3></div>
                <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
              </div>
              <form class="mn-hw-form" (ngSubmit)="createLabOrder()">
            <select class="mn-sa-input" [(ngModel)]="labForm.patientId" name="labPat" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <input class="mn-sa-input" [(ngModel)]="labForm.testName" name="testName" placeholder="Test Name (e.g. CBC, LFT) *" required />
            <input class="mn-sa-input" [(ngModel)]="labForm.sampleType" name="sampleType" placeholder="Sample Type (Blood/Urine)" />
            <input class="mn-sa-input" type="number" [(ngModel)]="labForm.price" name="labPrice" placeholder="Price" />
            <button class="mn-sa-save-btn" type="submit">Create Lab Order</button>
              </form>
            </div>
          </div>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Lab #</th><th>Test</th><th>Patient</th><th>Category</th><th>Status</th><th>Result</th><th>Action</th></tr></thead>
            <tbody>
              @for (l of pagedRows(labOrders); track l.id) {
                <tr>
                  <td><code>{{ l.orderNumber || l.id.slice(0, 8) }}</code></td>
                  <td><strong>{{ l.testName }}</strong></td>
                  <td>{{ l.patient?.fullName }}</td>
                  <td>{{ l.category || l.sampleType || 'PATHOLOGY' }}</td>
                  <td><span class="mn-sa-status is-active">{{ l.status }}</span></td>
                  <td>{{ l.resultValue || l.resultSummary || l.resultText || '-' }}</td>
                  <td>
                    @if (l.status !== 'VERIFIED' && canUpdateLabResult()) {
                      <button class="mn-sa-btn-view" (click)="verifyLabResult(l)">Publish Result</button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="mn-hw-empty">No lab orders yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
        </div>
      }

      <!-- BILLING & INSURANCE -->
      @if (activeTab === 'billing') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3>Billing, Collections &amp; Receipts ({{ bills.length }})</h3>
              <p>Centralized OPD/IPD/Pharmacy/Lab invoices, cash &amp; online collections, and printable receipts.</p>
            </div>
            <div class="mn-sa-controls">
              <input type="search" class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search invoice, patient..." />
              @if (canCreateBill()) {
                <button type="button" class="mn-sa-save-btn" (click)="openBillModal()">+ Generate Hospital Bill</button>
              }
            </div>
          </div>
        @if (showForm) {
          <div class="mn-hw-modal-backdrop" (click)="closeModals()">
            <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
              <div class="mn-hw-receipt-head">
                <div><span class="mn-sa-cat-badge">HOSPITAL BILLING</span><h3>Generate Hospital Bill</h3></div>
                <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
              </div>
              <form class="mn-hw-form" (ngSubmit)="createBill()">
            <select class="mn-sa-input" [(ngModel)]="billForm.patientId" name="billPat" required>
              <option value="">Select Patient *</option>
              @for (p of patients; track p.id) {
                <option [value]="p.id">{{ p.mrn }} - {{ p.fullName }}</option>
              }
            </select>
            <select class="mn-sa-input" [(ngModel)]="billForm.billCategory" name="billCat">
              <option value="OPD">OPD</option>
              <option value="IPD">IPD</option>
              <option value="EMERGENCY">Emergency</option>
              <option value="PHARMACY">Pharmacy</option>
              <option value="LAB">Laboratory</option>
              <option value="RADIOLOGY">Radiology</option>
              <option value="OT">Operation Theatre (OT)</option>
            </select>
            <input class="mn-sa-input" [(ngModel)]="billForm.itemLabel" name="itemLabel" placeholder="Service / Item Description *" required />
            <input class="mn-sa-input" type="number" [(ngModel)]="billForm.amount" name="amount" placeholder="Amount *" required />
            <button class="mn-sa-save-btn" type="submit">Create Invoice</button>
              </form>
            </div>
          </div>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Invoice #</th><th>Patient</th><th>Category</th><th>Total</th><th>Paid</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              @for (b of pagedRows(bills); track b.id) {
                <tr>
                  <td><code>{{ b.invoiceNo }}</code></td>
                  <td>{{ b.patient?.fullName }}</td>
                  <td>{{ b.billCategory }}</td>
                  <td>₹{{ b.totalAmount }}</td>
                  <td>₹{{ b.paidAmount }}</td>
                  <td><span class="mn-sa-status is-active">{{ b.status }}</span></td>
                  <td>
                    @if (b.status !== 'PAID') {
                      <button class="mn-sa-btn-view" (click)="payFullBill(b)">{{ isPatientRole() ? 'Pay Online' : 'Collect Payment' }}</button>
                    } @else {
                      <button class="mn-sa-btn-view" (click)="printReceipt(b)">Receipt</button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="mn-hw-empty">No hospital bills generated yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
        </div>
      }

      <!-- BLOOD BANK / AMBULANCE / SUPPORT -->
      @if (activeTab === 'support') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3>Blood Bank &amp; Support Ops ({{ bloodUnits.length }})</h3>
              <p>Blood unit inventory, expiry tracking, and hospital support operations.</p>
            </div>
            <div class="mn-sa-controls">
              <input type="search" class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search blood group, ambulance, log..." />
              @if (canManageBloodBank()) {
                <button type="button" class="mn-sa-save-btn" (click)="showForm = !showForm">+ Add Blood Unit</button>
              }
            </div>
          </div>
          @if (showForm) {
            <div class="mn-hw-modal-backdrop" (click)="closeModals()">
              <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
                <div class="mn-hw-receipt-head">
                  <div><span class="mn-sa-cat-badge">BLOOD BANK</span><h3>Add Blood Unit</h3></div>
                  <button type="button" class="mn-sa-btn-view" (click)="closeModals()">Close</button>
                </div>
                <form class="mn-hw-form" (ngSubmit)="createBloodUnit()">
              <select class="mn-sa-input" [(ngModel)]="bloodForm.bloodGroup" name="bg" required>
                <option value="">Blood Group *</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
              <input class="mn-sa-input" [(ngModel)]="bloodForm.donorName" name="donor" placeholder="Donor Full Name *" required />
              <input class="mn-sa-input" [(ngModel)]="bloodForm.component" name="comp" placeholder="Component (Whole Blood / RBC)" />
              <input class="mn-sa-input" [(ngModel)]="bloodForm.bagNumber" name="bag" placeholder="Bag Number *" required />
              <input class="mn-sa-input" type="date" [(ngModel)]="bloodForm.collectedAt" name="bcol" title="Collected Date" required />
              <input class="mn-sa-input" type="date" [(ngModel)]="bloodForm.expiryDate" name="bexp" title="Expiry Date" required />
              <button class="mn-sa-save-btn" type="submit">Add Blood Unit</button>
                </form>
              </div>
            </div>
          }
          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead><tr><th>Bag #</th><th>Blood Group</th><th>Component</th><th>Expiry Date</th><th>Status</th></tr></thead>
              <tbody>
                @for (u of pagedRows(bloodUnits); track u.id) {
                  <tr>
                    <td><code>{{ u.bagNumber }}</code></td>
                    <td><strong>{{ u.bloodGroup }}</strong></td>
                    <td>{{ u.component }}</td>
                    <td>{{ u.expiryDate }}</td>
                    <td><span class="mn-sa-status is-active">{{ u.status }}</span></td>
                  </tr>
                } @empty {
                  <tr><td colspan="5" class="mn-hw-empty">No blood bank units logged.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <h4 style="margin: 22px 0 10px;">Staff Leave &amp; Schedule Requests ({{ leaveRequests.length }})</h4>
          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead><tr><th>Staff Name</th><th>Role</th><th>Request Type</th><th>Dates</th><th>Reason</th><th>Status</th>@if (!isOwnerRole()) { <th>Actions</th> }</tr></thead>
              <tbody>
                @for (lr of leaveRequests; track lr.id) {
                  <tr>
                    <td><strong>{{ lr.staffName }}</strong><small>{{ lr.staffEmail }}</small></td>
                    <td><span class="mn-sa-cat-badge">{{ lr.staffRole }}</span></td>
                    <td>{{ lr.requestType }}</td>
                    <td>{{ lr.dates }}</td>
                    <td>{{ lr.reason }}</td>
                    <td><span class="mn-sa-status is-active">{{ lr.status }}</span></td>
                    @if (!isOwnerRole()) {
                      <td style="white-space:nowrap;">
                        @if (lr.status === 'Pending') {
                          <button type="button" class="mn-sa-btn-view" (click)="updateLeaveRequest(lr, 'Approved')">Approve</button>
                          <button type="button" class="mn-sa-btn-suspend" (click)="updateLeaveRequest(lr, 'Rejected')">Reject</button>
                        }
                      </td>
                    }
                  </tr>
                } @empty {
                  <tr><td colspan="7" class="mn-hw-empty">No staff leave or schedule requests submitted yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      @if (activeTab === 'payroll') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div>
              <h3>Employee Payroll Approvals ({{ (payrollData?.payrolls || []).length }})</h3>
              <p>Hospital Admin final approval authority for salary runs, bonuses, adjustments, and payroll rules.</p>
            </div>
            <div class="mn-sa-controls">
              <button type="button" class="mn-sa-btn-view" (click)="loadTabData('payroll')">Refresh</button>
            </div>
          </div>

          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead>
                <tr><th>Payroll #</th><th>Employee</th><th>Month</th><th>Gross</th><th>Deductions</th><th>Net Salary</th><th>Status</th><th>Admin Actions</th></tr>
              </thead>
              <tbody>
                @for (p of payrollData?.payrolls || []; track p.id) {
                  <tr>
                    <td><code>{{ p.payrollNo }}</code></td>
                    <td><strong>{{ p.employeeName }}</strong><div style="font-size:11.5px;color:#64748b;">{{ p.roleName }} &bull; {{ p.department }}</div></td>
                    <td>{{ p.month }}</td>
                    <td>₹{{ p.grossSalary }}</td>
                    <td>₹{{ p.deductionsTotal }}</td>
                    <td><strong>₹{{ p.netSalary }}</strong></td>
                    <td>
                      <span class="mn-sa-cat-badge">{{ p.status }}</span>
                      @if (p.rejectionReason) { <div style="font-size:11px;color:#dc2626;">{{ p.rejectionReason }}</div> }
                    </td>
                    <td style="display:flex;gap:6px;flex-wrap:wrap;">
                      @if (!isOwnerRole() && p.status === 'Pending Approval') {
                        <button type="button" class="mn-sa-btn-view" (click)="decidePayroll(p, 'Approved')">Approve</button>
                        <button type="button" class="mn-sa-btn-suspend" (click)="decidePayroll(p, 'Rejected')">Reject</button>
                      }
                      @if (!isOwnerRole() && (p.status === 'Approved' || p.status === 'Payment Pending')) {
                        <button type="button" class="mn-sa-btn-view" (click)="adjustPayroll(p)">Adjust</button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="8" class="mn-hw-empty">No payroll submissions waiting for approval.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <h4 style="margin: 22px 0 10px;">Pending Bonus &amp; Incentive Approvals ({{ pendingBonuses().length }})</h4>
          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead><tr><th>Employee</th><th>Month</th><th>Category</th><th>Amount</th><th>Description</th><th>Action</th></tr></thead>
              <tbody>
                @for (b of pendingBonuses(); track b.id) {
                  <tr>
                    <td><strong>{{ b.employeeName }}</strong></td><td>{{ b.month }}</td><td>{{ b.category }}</td>
                    <td><strong>₹{{ b.amount }}</strong></td><td>{{ b.description || '—' }}</td>
                    @if (!isOwnerRole()) {
                      <td style="display:flex;gap:6px;">
                        <button type="button" class="mn-sa-btn-view" (click)="decideBonus(b, 'Approved')">Approve</button>
                        <button type="button" class="mn-sa-btn-suspend" (click)="decideBonus(b, 'Rejected')">Reject</button>
                      </td>
                    }
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="mn-hw-empty">No pending bonus approvals.</td></tr>
                }
              </tbody>
            </table>
          </div>

          @if (!isOwnerRole()) {
            <h4 style="margin: 22px 0 10px;">Configure Hospital Payroll Rules &amp; Permissions</h4>
            <form class="mn-hw-form" (ngSubmit)="savePayrollRules()">
              <input type="number" class="mn-sa-input" [(ngModel)]="payrollRulesForm.workingDaysPerMonth" name="prWd" placeholder="Working Days/Month" />
              <input type="number" class="mn-sa-input" [(ngModel)]="payrollRulesForm.defaultPfPercent" name="prPf" placeholder="Default PF %" />
              <input type="number" class="mn-sa-input" [(ngModel)]="payrollRulesForm.defaultProfessionalTax" name="prPt" placeholder="Default Professional Tax (₹)" />
              <input type="number" class="mn-sa-input" [(ngModel)]="payrollRulesForm.overtimeHourlyRate" name="prOt" placeholder="Overtime Hourly Rate (₹)" />
              <label style="display:flex;align-items:center;gap:8px;font-size:13px;">
                <input type="checkbox" [(ngModel)]="payrollRulesForm.allowAccountantRecordPayment" name="prPayPerm" />
                Allow Accountant to Record Salary Payments
              </label>
              <button type="submit" class="mn-sa-save-btn">Save Payroll Rules</button>
            </form>
          }
        </div>
      }

      @if (activeTab !== 'overview' && totalFilteredCount > pageSize) {
        <div class="mn-sa-pagination">
          <button class="mn-sa-btn-view" (click)="page = page - 1" [disabled]="page <= 1">Prev</button>
          <span>Page {{ page }} of {{ totalPages }}</span>
          <button class="mn-sa-btn-view" (click)="page = page + 1" [disabled]="page >= totalPages">Next</button>
        </div>
      }
      @if (activeReceipt) {
        <div class="mn-hw-modal-backdrop" (click)="activeReceipt = null">
          <div class="mn-hw-receipt-card" (click)="$event.stopPropagation()">
            <div class="mn-hw-receipt-head">
              <div>
                <span class="mn-sa-cat-badge">OFFICIAL HOSPITAL RECEIPT</span>
                <h3>{{ auth.currentUser()?.organizationName || 'ManageZio Hospital' }}</h3>
              </div>
              <button class="mn-sa-btn-view" type="button" (click)="activeReceipt = null">Close</button>
            </div>
            <div class="mn-hw-receipt-grid">
              <div><small>Receipt / Invoice #</small><strong>{{ activeReceipt.receiptNo }}</strong></div>
              <div><small>Status</small><strong>{{ activeReceipt.status }}</strong></div>
              <div><small>Patient Name</small><strong>{{ activeReceipt.patientName }}</strong></div>
              <div><small>MRN</small><strong>{{ activeReceipt.mrn }}</strong></div>
              <div><small>Category / Service</small><strong>{{ activeReceipt.category }}</strong></div>
              <div><small>Payment Mode</small><strong>{{ activeReceipt.paymentMethod }}</strong></div>
              <div><small>Amount Paid</small><strong>₹{{ activeReceipt.paidAmount }} / ₹{{ activeReceipt.totalAmount }}</strong></div>
              @if (activeReceipt.tokenNumber) {
                <div><small>Token # / Slot</small><strong>#{{ activeReceipt.tokenNumber }} ({{ activeReceipt.slot }})</strong></div>
              }
            </div>
            <div class="mn-hw-receipt-actions">
              <button class="mn-sa-save-btn" type="button" (click)="triggerWindowPrint()">Print / Save PDF</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .mn-hw-tabs { display: flex; gap: 6px; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: thin; padding-bottom: 2px; }
    .mn-hw-tab-btn { flex: 0 0 auto; white-space: nowrap; padding: 7px 13px; border-radius: 9px; border: 1px solid var(--mn-border-color, #e2e8f0); background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-body, #334155); font-size: 12.5px; font-weight: 600; cursor: pointer; transition: all .15s ease; }
    .mn-hw-tab-btn:hover { background: var(--mn-surface, #ffffff); border-color: var(--mn-blue, #2563eb); color: var(--mn-blue, #2563eb); }
    .mn-hw-tab-btn.is-active { background: linear-gradient(135deg, #2563eb, #4f46e5); border-color: transparent; color: #ffffff; box-shadow: 0 4px 10px rgba(37, 99, 235, 0.25); }
    .mn-hw-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; padding: 14px; margin-bottom: 16px; border-radius: 12px; background: var(--mn-surface-muted, #f8fafc); border: var(--mn-border, 1px solid #e2e8f0); }
    .mn-hw-form-modal { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; padding: 16px; }
    .mn-hw-section-title { grid-column: 1 / -1; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; color: var(--mn-blue, #2563eb); padding-bottom: 4px; border-bottom: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-hw-field { display: flex; flex-direction: column; gap: 5px; }
    .mn-hw-field label { font-size: 11.5px; font-weight: 700; color: var(--mn-text-muted, #475569); }
    .mn-hw-toggle-card { grid-column: 1 / -1; display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border-radius: 10px; background: rgba(37, 99, 235, 0.06); border: 1px solid rgba(37, 99, 235, 0.22); cursor: pointer; }
    .mn-hw-toggle-card input { margin-top: 3px; width: 16px; height: 16px; accent-color: #2563eb; cursor: pointer; }
    .mn-hw-toggle-card strong { display: block; font-size: 13px; color: var(--mn-text-heading, #0f172a); }
    .mn-hw-toggle-card span { display: block; font-size: 11.5px; color: var(--mn-text-muted, #64748b); margin-top: 2px; }
    .mn-hw-form-actions { grid-column: 1 / -1; display: flex; justify-content: flex-end; align-items: center; gap: 10px; flex-wrap: wrap; padding-top: 6px; border-top: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-hw-empty { padding: 24px; text-align: center; color: var(--mn-text-muted, #64748b); font-size: 13px; }
    .mn-hw-limit-bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 12px 16px; margin-bottom: 14px; border-radius: 12px; background: rgba(37,99,235,.06); border: 1px solid rgba(37,99,235,.2); color: var(--mn-text-body, #1e293b); font-size: 13px; }
    .mn-hw-limit-edit { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .mn-hw-limit-edit label { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--mn-text-muted, #475569); font-weight: 600; }
    .mn-hw-num { width: 76px; padding: 6px 10px; }
    .mn-sa-table td small { display: block; color: var(--mn-text-muted, #64748b); font-size: 11px; margin-top: 2px; }
    .mn-sa-table td:last-child { white-space: nowrap; }
    .mn-sa-table td:last-child button { margin-right: 6px; }
    .mn-hw-slots-wrap { grid-column: 1 / -1; display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: 12px; background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-hw-slots-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .mn-hw-slots-label { display: inline-flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 700; color: var(--mn-text-heading, #0f172a); }
    .mn-hw-slot-selected-pill { padding: 2px 9px; border-radius: 999px; background: rgba(37, 99, 235, 0.12); color: var(--mn-blue, #2563eb); font-size: 11.5px; font-weight: 700; }
    .mn-hw-fee-pill { padding: 4px 11px; border-radius: 999px; background: rgba(16, 185, 129, 0.12); color: #059669; font-size: 12px; font-weight: 700; }
    .mn-hw-slots-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 8px; }
    .mn-hw-slot-chip { padding: 8px 10px; border-radius: 9px; font-size: 12px; font-weight: 600; text-align: center; cursor: pointer; border: 1px solid var(--mn-border-color, #cbd5e1); background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-body, #1e293b); transition: all .15s ease; }
    .mn-hw-slot-chip:hover:not(:disabled) { border-color: var(--mn-blue, #2563eb); color: var(--mn-blue, #2563eb); background: rgba(37, 99, 235, 0.05); }
    .mn-hw-slot-chip.selected { background: linear-gradient(135deg, #2563eb, #1d4ed8); border-color: transparent; color: #ffffff; box-shadow: 0 4px 10px rgba(37, 99, 235, 0.28); }
    .mn-hw-slot-chip.booked { opacity: .45; cursor: not-allowed; border-color: rgba(239,68,68,.4); color: #dc2626; text-decoration: line-through; }
    .mn-hw-modal-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,.58); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1200; }
    .mn-hw-modal-card { width: min(760px, 100%); max-height: 90vh; overflow-y: auto; background: var(--mn-surface, #ffffff); border: var(--mn-border, 1px solid #cbd5e1); border-radius: 16px; padding: 22px; color: var(--mn-text-body, #0f172a); display: flex; flex-direction: column; gap: 16px; box-shadow: 0 24px 60px rgba(15,23,42,.25); }
    .mn-hw-modal-card .mn-hw-form { margin-bottom: 0; }
    .mn-hw-receipt-card { width: min(520px, 100%); background: var(--mn-surface, #ffffff); border: var(--mn-border, 1px solid #cbd5e1); border-radius: 16px; padding: 22px; color: var(--mn-text-body, #0f172a); display: flex; flex-direction: column; gap: 16px; box-shadow: 0 24px 60px rgba(15,23,42,.25); }
    .mn-hw-receipt-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .mn-hw-receipt-head h3 { margin: 4px 0 0; font-size: 18px; color: var(--mn-text-heading, #0f172a); }
    .mn-hw-receipt-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 14px; border-radius: 12px; background: var(--mn-surface-muted, #f8fafc); border: var(--mn-border, 1px solid #e2e8f0); }
    .mn-hw-receipt-grid small { display: block; font-size: 11px; color: var(--mn-text-muted, #64748b); }
    .mn-hw-receipt-grid strong { font-size: 14px; color: var(--mn-text-heading, #0f172a); }
    .mn-hw-receipt-actions { display: flex; justify-content: flex-end; gap: 8px; }
  `],
})
export class HealthcareWorkspaceComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly auth = inject(AuthService);
  private hasInitialized = false;
  private doctorsLoaded = false;
  private slotTimer?: ReturnType<typeof setTimeout>;

  @Input() set initialTab(tab: HealthcareTab | undefined) {
    if (tab && tab !== this.activeTab) {
      this.activeTab = tab;
      if (this.hasInitialized) {
        this.loadTabData(tab);
      }
    }
  }

  readonly tabs: Array<{ key: HealthcareTab; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'patients', label: 'Patients & MRN' },
    { key: 'appointments', label: 'Appointments & Queue' },
    { key: 'clinical', label: 'OPD / Emergency / ICU' },
    { key: 'ipd', label: 'IPD & Wards' },
    { key: 'ot', label: 'Operation Theatre' },
    { key: 'pharmacy', label: 'Pharmacy (FEFO)' },
    { key: 'diagnostics', label: 'Lab & Radiology' },
    { key: 'billing', label: 'Billing & TPA' },
    { key: 'payroll', label: 'Payroll Approvals' },
    { key: 'meetings', label: 'Staff Meetings' },
    { key: 'support', label: 'Blood Bank & Ops' },
  ];

  @Output() tabLabelChange = new EventEmitter<string>();
  @Input() set externalTabLabel(label: string) {
    if (!label) return;
    const match = this.visibleTabs.find((t) => t.label === label);
    if (match && match.key !== this.activeTab) {
      this.selectTab(match.key, false);
    }
  }

  activeTab: HealthcareTab = 'overview';
  loading = false;
  saving = false;
  showForm = false;
  showBedForm = false;
  showDispenseForm = false;
  errorMsg = '';
  successMsg = '';
  searchTerm = '';
  page = 1;
  readonly pageSize = 10;
  totalFilteredCount = 0;

  overview: any = {
    stats: {
      totalPatients: 0,
      todayAppointments: 0,
      activeAdmissions: 0,
      occupiedBeds: 0,
      totalBeds: 0,
      pendingLabs: 0,
      pendingRadiology: 0,
      lowStockMedicines: 0,
      expiringMedicines: 0,
      scheduledSurgeries: 0,
      totalRevenue: 0,
      todayCollections: 0,
      cashCollections: 0,
      onlineCollections: 0,
      bloodUnitsCount: 0,
      unpaidBillsCount: 0,
      pendingAmount: 0,
    },
  };
  apptSettings: any = null;
  limitForm = { dailyTokenLimit: 50, maxPatientBookingsPerDay: 2 };
  doctors: Array<{ id: string; fullName: string; department: string; consultationFee: number }> = [];
  availableSlots: Array<{ time: string; available: boolean }> = [];
  readonly departments = [
    'General Medicine', 'Cardiology', 'Pediatrics', 'Orthopedics',
    'Gynecology', 'Dermatology', 'ENT', 'Dental', 'Ophthalmology', 'Emergency',
  ];
  patients: any[] = [];
  appointments: any[] = [];
  clinicalRecords: any[] = [];
  beds: any[] = [];
  admissions: any[] = [];
  surgeries: any[] = [];
  medicines: any[] = [];
  labOrders: any[] = [];
  bills: any[] = [];
  bloodUnits: any[] = [];
  leaveRequests: any[] = [];
  payrollData: any = null;
  payrollRulesForm = { workingDaysPerMonth: 26, defaultPfPercent: 12, defaultProfessionalTax: 200, overtimeHourlyRate: 250, allowAccountantRecordPayment: true };

  apptPatientSearch = '';
  bookNowWithRegistration = true;
  activeReceipt: {
    receiptNo: string;
    patientName: string;
    mrn: string;
    category: string;
    paymentMethod: string;
    paidAmount: number;
    totalAmount: number;
    status: string;
    tokenNumber?: number;
    slot?: string;
  } | null = null;

  patientForm = { fullName: '', phone: '', gender: 'MALE', bloodGroup: '', allergies: '', insuranceProvider: '' };
  apptForm = { patientId: '', doctorName: '', department: 'General Medicine', appointmentDate: new Date().toISOString().slice(0, 10), timeSlot: '10:00', visitType: 'OPD', chiefComplaint: '', consultationFee: 500, paymentMode: 'CASH', gatewayReference: '' };
  clinicalForm = { patientId: '', encounterType: 'OPD', triagePriority: '', chiefComplaint: '', diagnosis: '', vitalsText: '' };
  bedForm = { wardName: '', roomNumber: '', bedNumber: '', bedType: 'GENERAL', dailyCharge: 1500 };
  admitForm = { patientId: '', bedId: '', attendingDoctor: '', reason: '' };
  otForm = { patientId: '', otRoom: '', procedureName: '', surgeonName: '', scheduledAt: '' };
  medForm = { name: '', genericName: '', batchNumber: '', expiryDate: '', purchasePrice: 8, sellingPrice: 10, stockQty: 50 };
  dispenseForm = { patientId: '', medicineId: '', quantity: 1 };
  labForm = { patientId: '', testName: '', sampleType: 'Blood', price: 500 };
  billForm = { patientId: '', billCategory: 'OPD', itemLabel: '', amount: 500 };
  bloodForm = { bloodGroup: 'O+', donorName: '', component: 'Whole Blood', bagNumber: '', collectedAt: new Date().toISOString().slice(0, 10), expiryDate: '' };

  get roleBanner(): { badge: string; title: string; description: string } {
    const u = this.auth.currentUser();
    const label = u?.roleLabel?.toUpperCase().replace(/\s+/g, '_') || '';
    if (this.isPatientRole()) {
      return {
        badge: 'PATIENT PORTAL',
        title: 'Patient Portal',
        description: 'Book online OPD appointments, track your live token, and view prescriptions, lab reports & receipts.',
      };
    }
    if (u?.role === 'owner' || label === 'OWNER') {
      return {
        badge: 'HOSPITAL OWNER',
        title: 'Hospital Owner Dashboard',
        description: 'Complete oversight of branches, revenue, cash & online collections, doctors, staff, and hospital operations.',
      };
    }
    if (u?.role === 'admin' || label === 'ADMIN' || label === 'BRANCH_ADMIN') {
      return {
        badge: 'HOSPITAL ADMIN',
        title: 'Hospital Admin Dashboard',
        description: 'Manage patient registrations, doctor schedules, daily token limits, billing, and hospital operations.',
      };
    }
    if (u?.role === 'manager' || label === 'MANAGER' || label === 'DEPARTMENT_MANAGER') {
      return {
        badge: 'HOSPITAL MANAGER',
        title: 'Hospital Manager Dashboard',
        description: 'Coordinate departments, OPD/IPD patient flow, ward bed occupancy, OT schedules, and staff operations.',
      };
    }
    const map: Record<string, { badge: string; title: string; description: string }> = {
      DOCTOR: {
        badge: 'DOCTOR PORTAL',
        title: 'Doctor Clinical Dashboard',
        description: 'Manage today’s OPD queue, record clinical diagnoses & vitals, oversee IPD rounds, and order diagnostics.',
      },
      COMPOUNDER: {
        badge: 'COMPOUNDER DESK',
        title: 'Compounder Operations Dashboard',
        description: 'Register patients, book OPD/walk-in tokens, collect cash or online fees with receipts, and dispense medicines.',
      },
      RECEPTIONIST: {
        badge: 'FRONT DESK',
        title: 'Reception & Front Desk Dashboard',
        description: 'Register new patients, book OPD/walk-in tokens, manage check-in queues, and issue counter receipts.',
      },
      NURSE: {
        badge: 'NURSING CARE',
        title: 'Nursing & Ward Care Dashboard',
        description: 'Monitor triage vitals, ward & ICU bed availability, patient admissions, and blood bank logs.',
      },
      PHARMACIST: {
        badge: 'PHARMACY (FEFO)',
        title: 'Pharmacy Operations Dashboard',
        description: 'Track FEFO medicine batches, near-expiry & low-stock alerts, and dispense patient prescriptions.',
      },
      LAB_TECHNICIAN: {
        badge: 'LABORATORY (LIS)',
        title: 'Lab Technician Dashboard',
        description: 'Process laboratory test orders, track sample collection, and publish diagnostic reports.',
      },
      RADIOLOGIST: {
        badge: 'RADIOLOGY (RIS)',
        title: 'Radiology & Imaging Dashboard',
        description: 'Manage imaging orders and publish radiology diagnostic reports.',
      },
      ACCOUNTANT: {
        badge: 'ACCOUNTS & FINANCE',
        title: 'Accountant Financial Dashboard',
        description: 'Monitor cash & online collections, verify hospital invoices, and reconcile pending bills & receipts.',
      },
      CASHIER: {
        badge: 'BILLING COUNTER',
        title: 'Cashier & Billing Dashboard',
        description: 'Collect consultation and hospital bill payments via cash or online modes and print official receipts.',
      },
    };
    return (
      map[label] ?? {
        badge: 'HOSPITAL STAFF',
        title: `${u?.roleLabel || 'Hospital'} Dashboard`,
        description: 'Access your assigned hospital modules, schedules, and live operational records.',
      }
    );
  }

  get visibleTabs(): Array<{ key: HealthcareTab; label: string }> {
    if (this.isPatientRole()) {
      return [
        { key: 'appointments', label: 'My Appointments & Token' },
        { key: 'clinical', label: 'My Prescriptions & Visits' },
        { key: 'diagnostics', label: 'My Lab Reports' },
        { key: 'billing', label: 'My Bills' },
      ];
    }
    const label = this.auth.currentUser()?.roleLabel?.toUpperCase().replace(/\s+/g, '_') || '';
    if (label === 'RECEPTIONIST') {
      return this.tabs.filter((t) => ['overview', 'patients', 'appointments', 'billing'].includes(t.key));
    }
    if (label === 'COMPOUNDER') {
      return this.tabs.filter((t) => ['overview', 'patients', 'appointments', 'pharmacy', 'ipd', 'billing'].includes(t.key));
    }
    if (label === 'PHARMACIST') {
      return this.tabs.filter((t) => ['overview', 'pharmacy', 'patients', 'billing'].includes(t.key));
    }
    if (label === 'LAB_TECHNICIAN' || label === 'RADIOLOGIST') {
      return this.tabs.filter((t) => ['overview', 'diagnostics', 'patients'].includes(t.key));
    }
    if (label === 'NURSE') {
      return this.tabs.filter((t) => ['overview', 'patients', 'appointments', 'clinical', 'ipd', 'support'].includes(t.key));
    }
    if (label === 'ACCOUNTANT' || label === 'CASHIER') {
      return this.tabs.filter((t) => ['overview', 'billing', 'appointments', 'patients'].includes(t.key));
    }
    if (label === 'DOCTOR') {
      return this.tabs.filter((t) => ['overview', 'appointments', 'clinical', 'ipd', 'ot', 'diagnostics', 'patients'].includes(t.key));
    }
    if (label === 'STAFF' || label === 'HR_MANAGER') {
      return this.tabs.filter((t) => ['overview', 'ipd', 'support', 'appointments'].includes(t.key));
    }
    return this.tabs;
  }

  get activeTabLabel(): string {
    return this.tabs.find((t) => t.key === this.activeTab)?.label || '';
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalFilteredCount / this.pageSize));
  }

  ngOnInit(): void {
    this.hasInitialized = true;
    const initialTab: HealthcareTab =
      this.activeTab !== 'overview'
        ? this.activeTab
        : this.isPatientRole()
          ? 'appointments'
          : 'overview';
    this.activeTab = initialTab;
    this.loadTabData(initialTab);
  }

  selectTab(tab: HealthcareTab, emit = true): void {
    const u = this.auth.currentUser();
    if (tab !== 'overview' && u && ['owner', 'admin', 'manager', 'staff', 'employee', 'customer'].includes(u.role) && !this.router.url.includes('/hospital/')) {
      void this.router.navigate([`/${u.role}/hospital/${tab}`]);
      return;
    }
    this.activeTab = tab;
    this.showForm = false;
    this.showBedForm = false;
    this.showDispenseForm = false;
    this.errorMsg = '';
    this.successMsg = '';
    this.searchTerm = '';
    this.page = 1;
    if (emit) {
      const label = this.visibleTabs.find((t) => t.key === tab)?.label;
      if (label) this.tabLabelChange.emit(label);
    }
    this.loadTabData(tab);
  }

  closeModals(): void {
    this.showForm = false;
    this.showBedForm = false;
    this.showDispenseForm = false;
  }

  reloadActive(): void {
    this.loadTabData(this.activeTab);
  }

  resetPage(): void {
    this.page = 1;
  }

  availableBeds(): any[] {
    return this.beds.filter((b) => b.status === 'AVAILABLE');
  }

  pagedRows(rows: any[]): any[] {
    const q = this.searchTerm.trim().toLowerCase();
    const filtered = q
      ? rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q))
      : rows;
    this.totalFilteredCount = filtered.length;
    const start = (this.page - 1) * this.pageSize;
    return filtered.slice(start, start + this.pageSize);
  }

  private ensurePatientsLoaded(): void {
    if (!this.patients.length) {
      this.http.get<any[]>(API_ENDPOINTS.healthcare.patients).subscribe({
        next: (rows) => {
          this.patients = rows || [];
          this.cdr.markForCheck();
        },
      });
    }
  }

  loadTabData(tab: HealthcareTab): void {
    this.loading = true;
    this.errorMsg = '';
    const done = () => {
      this.loading = false;
      this.cdr.markForCheck();
    };
    const fail = (err: any) => {
      const msg = err?.error?.message;
      this.errorMsg = Array.isArray(msg) ? msg.join(' • ') : (msg || 'Failed to load healthcare records.');
      this.loading = false;
      this.cdr.markForCheck();
    };

    switch (tab) {
      case 'overview':
        if (!this.isPatientRole()) {
          this.http.get<any[]>(API_ENDPOINTS.healthcare.leaveRequests).subscribe({
            next: (lr) => { this.leaveRequests = lr || []; this.cdr.markForCheck(); },
            error: () => undefined,
          });
        }
        this.http.get(API_ENDPOINTS.healthcare.overview).subscribe({ next: (d) => { this.overview = d; done(); }, error: fail });
        break;
      case 'patients':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.patients).subscribe({ next: (d) => { this.patients = d; done(); }, error: fail });
        break;
      case 'appointments':
        this.http.get<any>(API_ENDPOINTS.healthcare.settings).subscribe({
          next: (s) => {
            this.apptSettings = s;
            this.limitForm = { dailyTokenLimit: s.dailyTokenLimit, maxPatientBookingsPerDay: s.maxPatientBookingsPerDay };
            this.cdr.markForCheck();
          },
        });
        this.http.get<any[]>(API_ENDPOINTS.healthcare.appointments).subscribe({ next: (d) => { this.appointments = d; done(); }, error: fail });
        break;
      case 'clinical':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.clinicalRecords).subscribe({ next: (d) => { this.clinicalRecords = d; done(); }, error: fail });
        break;
      case 'ipd':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.beds).subscribe({
          next: (b) => {
            this.beds = b;
            this.cdr.markForCheck();
          },
        });
        this.http.get<any[]>(API_ENDPOINTS.healthcare.admissions).subscribe({ next: (d) => { this.admissions = d; done(); }, error: fail });
        break;
      case 'ot':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.surgeries).subscribe({ next: (d) => { this.surgeries = d; done(); }, error: fail });
        break;
      case 'pharmacy':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.medicines).subscribe({ next: (d) => { this.medicines = d; done(); }, error: fail });
        break;
      case 'diagnostics':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.labOrders).subscribe({ next: (d) => { this.labOrders = d; done(); }, error: fail });
        break;
      case 'billing':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.bills).subscribe({ next: (d) => { this.bills = d; done(); }, error: fail });
        break;
      case 'support':
        this.http.get<any[]>(API_ENDPOINTS.healthcare.leaveRequests).subscribe({ next: (lr) => { this.leaveRequests = lr || []; this.cdr.markForCheck(); } });
        this.http.get<any[]>(API_ENDPOINTS.healthcare.bloodBank).subscribe({ next: (d) => { this.bloodUnits = d; done(); }, error: fail });
        break;
      case 'meetings':
        done();
        break;
      case 'payroll':
        this.http.get<any>(API_ENDPOINTS.hospitalStaff.payrollOverview()).subscribe({
          next: (d) => {
            this.payrollData = d;
            if (d?.rules) this.payrollRulesForm = { ...this.payrollRulesForm, ...d.rules };
            done();
          },
          error: fail,
        });
        break;
    }
  }

  pendingBonuses(): any[] {
    return (this.payrollData?.bonuses || []).filter((b: any) => b.status === 'Pending Approval');
  }

  decidePayroll(p: any, decision: 'Approved' | 'Rejected'): void {
    const reason = decision === 'Rejected' ? (window.prompt('Enter rejection reason:') || '') : '';
    if (decision === 'Rejected' && !reason.trim()) return;
    this.http.patch(API_ENDPOINTS.hospitalStaff.payrollDecision(p.id), { decision, reason }).subscribe({
      next: () => { this.successMsg = `Payroll ${p.payrollNo} ${decision.toLowerCase()}.`; this.loadTabData('payroll'); },
      error: (err) => (this.errorMsg = err?.error?.message || 'Failed to update payroll.'),
    });
  }

  decideBonus(b: any, status: 'Approved' | 'Rejected'): void {
    const reason = status === 'Rejected' ? (window.prompt('Rejection reason:') || '') : '';
    this.http.patch(API_ENDPOINTS.hospitalStaff.payrollBonusDecision(b.id), { status, reason }).subscribe({
      next: () => { this.successMsg = `Bonus ${status.toLowerCase()}.`; this.loadTabData('payroll'); },
      error: (err) => (this.errorMsg = err?.error?.message || 'Failed to update bonus.'),
    });
  }

  adjustPayroll(p: any): void {
    const bonusDelta = Number(window.prompt('Bonus adjustment (+/- ₹):', '0') || 0);
    const deductionDelta = Number(window.prompt('Deduction adjustment (+/- ₹):', '0') || 0);
    const reason = window.prompt('Authorized adjustment reason:') || '';
    if (!reason.trim()) return;
    this.http.patch(API_ENDPOINTS.hospitalStaff.payrollAdjust(p.id), { bonusDelta, deductionDelta, reason }).subscribe({
      next: () => { this.successMsg = `Adjusted ${p.payrollNo}.`; this.loadTabData('payroll'); },
      error: (err) => (this.errorMsg = err?.error?.message || 'Adjustment failed.'),
    });
  }

  savePayrollRules(): void {
    this.http.patch(API_ENDPOINTS.hospitalStaff.payrollRules, this.payrollRulesForm).subscribe({
      next: () => { this.successMsg = 'Hospital payroll rules & permissions updated.'; this.loadTabData('payroll'); },
      error: (err) => (this.errorMsg = err?.error?.message || 'Failed to save payroll rules.'),
    });
  }

  updateLeaveRequest(lr: any, status: 'Approved' | 'Rejected'): void {
    this.http.patch(API_ENDPOINTS.healthcare.leaveRequestUpdate(lr.source, lr.id), { status }).subscribe({
      next: () => {
        this.successMsg = `Request ${status.toLowerCase()} and ${lr.staffName} notified.`;
        this.loadTabData(this.activeTab);
      },
      error: (err) => (this.errorMsg = err?.error?.message || 'Failed to update leave request.'),
    });
  }

  isPatientRole(): boolean {
    const u = this.auth.currentUser();
    return u?.role === 'customer' || u?.roleLabel?.toUpperCase() === 'PATIENT';
  }

  canManageTokenLimits(): boolean {
    const u = this.auth.currentUser();
    const label = u?.roleLabel?.toUpperCase() || '';
    return (
      u?.role === 'owner' ||
      u?.role === 'admin' ||
      u?.role === 'manager' ||
      label === 'RECEPTIONIST' ||
      label === 'COMPOUNDER'
    );
  }

  private roleKey(): string {
    const u = this.auth.currentUser();
    if (this.isPatientRole()) return 'PATIENT';
    if (u?.role === 'owner') return 'OWNER';
    if (u?.role === 'admin') return 'ADMIN';
    if (u?.role === 'manager') return 'MANAGER';
    return (u?.roleLabel || '').toUpperCase().replace(/\s+/g, '_');
  }

  showKpi(key: string): boolean {
    const r = this.roleKey();
    if (['OWNER', 'ADMIN', 'BRANCH_ADMIN', 'MANAGER', 'DEPARTMENT_MANAGER'].includes(r)) return true;
    const map: Record<string, string[]> = {
      DOCTOR: ['patients', 'appointments', 'admissions', 'diagnostics', 'ot'],
      COMPOUNDER: ['patients', 'appointments', 'pharmacy', 'todayCollections', 'cash', 'online', 'pendingBills'],
      RECEPTIONIST: ['patients', 'appointments', 'todayCollections', 'cash', 'online', 'pendingBills'],
      ACCOUNTANT: ['revenue', 'todayCollections', 'cash', 'online', 'pendingBills', 'appointments'],
      CASHIER: ['revenue', 'todayCollections', 'cash', 'online', 'pendingBills'],
      PHARMACIST: ['pharmacy', 'patients', 'todayCollections', 'pendingBills'],
      LAB_TECHNICIAN: ['diagnostics', 'patients', 'appointments'],
      RADIOLOGIST: ['diagnostics', 'patients', 'appointments'],
      NURSE: ['patients', 'appointments', 'admissions', 'beds'],
      STAFF: ['admissions', 'beds', 'appointments'],
      HR_MANAGER: ['patients', 'appointments', 'admissions', 'beds'],
    };
    return (map[r] ?? ['patients', 'appointments']).includes(key);
  }

  isOwnerRole(): boolean {
    const u = this.auth.currentUser();
    return u?.role === 'owner' || u?.roleLabel?.toUpperCase() === 'OWNER';
  }

  canCreatePatient(): boolean {
    return ['ADMIN', 'BRANCH_ADMIN', 'MANAGER', 'DEPARTMENT_MANAGER', 'RECEPTIONIST', 'COMPOUNDER', 'DOCTOR', 'NURSE'].includes(this.roleKey());
  }

  canManageBeds(): boolean {
    return ['ADMIN', 'BRANCH_ADMIN', 'MANAGER'].includes(this.roleKey());
  }

  canAdmitPatient(): boolean {
    return ['ADMIN', 'BRANCH_ADMIN', 'MANAGER', 'DOCTOR', 'NURSE', 'COMPOUNDER', 'RECEPTIONIST'].includes(this.roleKey());
  }

  canDischarge(): boolean {
    return ['ADMIN', 'DOCTOR'].includes(this.roleKey());
  }

  canManagePharmacy(): boolean {
    return ['ADMIN', 'MANAGER', 'PHARMACIST', 'COMPOUNDER'].includes(this.roleKey());
  }

  canOrderLab(): boolean {
    return ['ADMIN', 'DOCTOR', 'LAB_TECHNICIAN', 'COMPOUNDER', 'RECEPTIONIST'].includes(this.roleKey());
  }

  canUpdateLabResult(): boolean {
    return ['ADMIN', 'DOCTOR', 'LAB_TECHNICIAN'].includes(this.roleKey());
  }

  canCreateBill(): boolean {
    return ['ADMIN', 'MANAGER', 'ACCOUNTANT', 'CASHIER', 'RECEPTIONIST', 'COMPOUNDER'].includes(this.roleKey());
  }

  canManageBloodBank(): boolean {
    return ['ADMIN', 'DOCTOR', 'NURSE', 'LAB_TECHNICIAN'].includes(this.roleKey());
  }

  canWriteClinical(): boolean {
    const u = this.auth.currentUser();
    const label = u?.roleLabel?.toUpperCase() || '';
    return (
      u?.role === 'admin' ||
      label === 'DOCTOR' ||
      label === 'NURSE'
    );
  }

  saveTokenLimits(): void {
    this.http.patch<any>(API_ENDPOINTS.healthcare.settings, this.limitForm).subscribe({
      next: (s) => {
        this.apptSettings = s;
        this.successMsg = `Daily limit updated: ${s.dailyTokenLimit} tokens/day (${s.maxPatientBookingsPerDay}/patient/day).`;
      },
      error: (err) => (this.errorMsg = err?.error?.message || 'Failed to update daily token limit.'),
    });
  }

  openPatientModal(): void {
    this.errorMsg = '';
    this.showForm = true;
    this.ensureDefaultSlots();
    this.ensureDoctorsLoaded();
    this.cdr.markForCheck();
  }

  private ensureDefaultSlots(): void {
    if (this.availableSlots.length) return;
    const defaults = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];
    this.availableSlots = defaults.map((time) => ({ time, available: true }));
    if (!this.apptForm.timeSlot) {
      this.apptForm.timeSlot = defaults[0];
    }
  }

  private ensureDoctorsLoaded(): void {
    this.loadAvailableSlots();
    if (!this.doctorsLoaded) {
      this.doctorsLoaded = true;
      this.http.get<any[]>(API_ENDPOINTS.healthcare.doctors).subscribe({
        next: (docs) => {
          this.doctors = docs || [];
          if (this.doctors.length && !this.apptForm.doctorName) {
            this.onDoctorSelect(this.doctors[0].fullName);
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.doctorsLoaded = false;
        },
      });
    }
  }

  openApptForm(): void {
    if (this.isPatientRole()) {
      this.apptForm.paymentMode = 'ONLINE';
    } else {
      this.ensurePatientsLoaded();
    }
    this.showForm = !this.showForm;
    if (this.showForm) {
      this.ensureDefaultSlots();
      this.ensureDoctorsLoaded();
    }
    this.cdr.markForCheck();
  }

  onDoctorSelect(doctorName: string): void {
    const doc = this.doctors.find((d) => d.fullName === doctorName);
    if (doc) {
      this.apptForm.doctorName = doc.fullName;
      this.apptForm.department = doc.department || 'General Medicine';
      this.apptForm.consultationFee = doc.consultationFee ?? 500;
    }
    this.loadAvailableSlots();
  }

  loadAvailableSlots(): void {
    clearTimeout(this.slotTimer);
    this.slotTimer = setTimeout(() => {
      const params = new URLSearchParams({
        date: this.apptForm.appointmentDate || new Date().toISOString().slice(0, 10),
        ...(this.apptForm.doctorName ? { doctorName: this.apptForm.doctorName } : {}),
      });
      this.http.get<any>(`${API_ENDPOINTS.healthcare.appointmentSlots}?${params.toString()}`).subscribe({
        next: (res) => {
          this.availableSlots = res?.slots || [];
          const firstOpen = this.availableSlots.find((s) => s.available);
          if (firstOpen && !this.availableSlots.some((s) => s.time === this.apptForm.timeSlot && s.available)) {
            this.apptForm.timeSlot = firstOpen.time;
          }
          this.cdr.markForCheck();
        },
      });
    }, 180);
  }
  openClinicalForm(): void { this.ensurePatientsLoaded(); this.showForm = !this.showForm; }
  openBedModal(): void { this.showBedForm = !this.showBedForm; }
  openAdmitModal(): void { this.ensurePatientsLoaded(); this.showForm = !this.showForm; }
  openOtForm(): void { this.ensurePatientsLoaded(); this.showForm = !this.showForm; }
  openDispenseModal(): void { this.ensurePatientsLoaded(); this.showDispenseForm = !this.showDispenseForm; }
  openLabModal(): void { this.ensurePatientsLoaded(); this.showForm = !this.showForm; }
  openBillModal(): void { this.ensurePatientsLoaded(); this.showForm = !this.showForm; }

  private submitPost(url: string, body: any, onOk: () => void): void {
    if (this.saving) return;
    this.saving = true;
    this.errorMsg = '';
    this.cdr.markForCheck();
    this.http
      .post(url, body)
      .pipe(
        finalize(() => {
          this.saving = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          this.showForm = false;
          this.showBedForm = false;
          this.showDispenseForm = false;
          this.successMsg = 'Saved successfully.';
          onOk();
          this.cdr.markForCheck();
        },
        error: (err) => {
          const msg = err?.error?.message;
          this.errorMsg = Array.isArray(msg) ? msg.join(' • ') : (msg || 'Action failed.');
          this.cdr.markForCheck();
        },
      });
  }

  createPatient(): void {
    if (this.saving) return;
    if (!this.bookNowWithRegistration) {
      this.submitPost(API_ENDPOINTS.healthcare.patients, this.patientForm, () => this.loadTabData('patients'));
      return;
    }
    if (!this.apptForm.doctorName?.trim()) {
      this.errorMsg = 'Please select a doctor to book the appointment.';
      return;
    }
    if (!this.apptForm.timeSlot) {
      this.errorMsg = 'Please select an available time slot.';
      return;
    }
    this.saving = true;
    this.errorMsg = '';
    this.cdr.markForCheck();
    this.http.post<any>(API_ENDPOINTS.healthcare.patients, this.patientForm).subscribe({
      next: (patient) => {
        const apptPayload = {
          patientId: patient.id,
          doctorName: this.apptForm.doctorName,
          department: this.apptForm.department,
          appointmentDate: this.apptForm.appointmentDate,
          timeSlot: this.apptForm.timeSlot,
          visitType: this.apptForm.visitType,
          chiefComplaint: this.apptForm.chiefComplaint || undefined,
          consultationFee: Number(this.apptForm.consultationFee || 0),
          paymentMode: this.apptForm.paymentMode,
          paymentStatus: 'PAID',
          gatewayReference: this.apptForm.paymentMode === 'CASH' ? undefined : (this.apptForm.gatewayReference?.trim() || undefined),
        };
        this.http
          .post<any>(API_ENDPOINTS.healthcare.appointments, apptPayload)
          .pipe(
            finalize(() => {
              this.saving = false;
              this.cdr.markForCheck();
            }),
          )
          .subscribe({
            next: (appt) => {
              this.showForm = false;
              this.successMsg = `Patient ${patient.fullName} (${patient.mrn}) registered, Token #${appt.tokenNumber} booked & ₹${appt.consultationFee} collected (${appt.paymentMode}).`;
              this.patientForm = { fullName: '', phone: '', gender: 'MALE', bloodGroup: '', allergies: '', insuranceProvider: '' };
              this.loadTabData('patients');
              if (appt.receiptNumber) {
                this.openAppointmentReceipt(appt);
              }
              this.cdr.markForCheck();
            },
            error: (err) => {
              const msg = err?.error?.message;
              this.errorMsg = `Patient registered (${patient.mrn}), but appointment failed: ${Array.isArray(msg) ? msg.join(' • ') : (msg || 'Error')}`;
              this.loadTabData('patients');
              this.cdr.markForCheck();
            },
          });
      },
      error: (err) => {
        this.saving = false;
        const msg = err?.error?.message;
        this.errorMsg = Array.isArray(msg) ? msg.join(' • ') : (msg || 'Failed to register patient.');
        this.cdr.markForCheck();
      },
    });
  }
  createAppointment(): void {
    if (!this.apptForm.doctorName?.trim()) {
      this.errorMsg = 'Please select a doctor before booking an appointment.';
      return;
    }
    if (!this.isPatientRole() && !this.apptForm.patientId) {
      this.errorMsg = 'Please select a patient before booking an appointment.';
      return;
    }
    const payload = this.isPatientRole()
      ? {
          doctorName: this.apptForm.doctorName,
          department: this.apptForm.department,
          appointmentDate: this.apptForm.appointmentDate,
          timeSlot: this.apptForm.timeSlot,
          chiefComplaint: this.apptForm.chiefComplaint || undefined,
          consultationFee: Number(this.apptForm.consultationFee || 0),
          visitType: 'ONLINE',
          paymentMode: this.apptForm.paymentMode === 'CASH' ? 'ONLINE' : this.apptForm.paymentMode,
          gatewayReference: this.apptForm.gatewayReference?.trim() || undefined,
        }
      : {
          patientId: this.apptForm.patientId,
          doctorName: this.apptForm.doctorName,
          department: this.apptForm.department,
          appointmentDate: this.apptForm.appointmentDate,
          timeSlot: this.apptForm.timeSlot,
          visitType: this.apptForm.visitType,
          chiefComplaint: this.apptForm.chiefComplaint || undefined,
          consultationFee: Number(this.apptForm.consultationFee || 0),
          paymentMode: this.apptForm.paymentMode,
          paymentStatus: 'PAID',
          gatewayReference: this.apptForm.paymentMode === 'CASH' ? undefined : (this.apptForm.gatewayReference?.trim() || undefined),
        };
    this.submitPost(API_ENDPOINTS.healthcare.appointments, payload, () => this.loadTabData('appointments'));
  }
  updateApptStatus(id: string, status: string): void {
    this.http.patch(API_ENDPOINTS.healthcare.appointmentStatus(id), { status }).subscribe({
      next: () => this.loadTabData('appointments'),
      error: (err) => (this.errorMsg = err?.error?.message || 'Failed to update status'),
    });
  }
  createClinicalRecord(): void {
    const payload = {
      patientId: this.clinicalForm.patientId,
      visitMode: this.clinicalForm.encounterType,
      isEmergency: this.clinicalForm.encounterType === 'EMERGENCY',
      triagePriority: this.clinicalForm.triagePriority || undefined,
      symptoms: this.clinicalForm.chiefComplaint || undefined,
      diagnosis: this.clinicalForm.diagnosis || undefined,
      bp: this.clinicalForm.vitalsText || undefined,
    };
    this.submitPost(API_ENDPOINTS.healthcare.clinicalRecords, payload, () => this.loadTabData('clinical'));
  }
  createBed(): void {
    const payload = {
      wardName: this.bedForm.wardName,
      roomNumber: this.bedForm.roomNumber || '101',
      bedNumber: this.bedForm.bedNumber,
      bedCategory: this.bedForm.bedType,
      dailyCharge: Number(this.bedForm.dailyCharge || 1000),
    };
    this.submitPost(API_ENDPOINTS.healthcare.beds, payload, () => this.loadTabData('ipd'));
  }
  admitPatient(): void {
    const payload = {
      patientId: this.admitForm.patientId,
      bedId: this.admitForm.bedId || undefined,
      attendingDoctor: this.admitForm.attendingDoctor || undefined,
      admissionNotes: this.admitForm.reason || undefined,
    };
    this.submitPost(API_ENDPOINTS.healthcare.admissions, payload, () => this.loadTabData('ipd'));
  }
  discharge(id: string): void {
    this.http.patch(API_ENDPOINTS.healthcare.admissionDischarge(id), { dischargeSummary: 'Discharged by clinician' }).subscribe({
      next: () => this.loadTabData('ipd'),
      error: (err) => (this.errorMsg = err?.error?.message || 'Discharge failed'),
    });
  }
  createSurgery(): void {
    this.submitPost(API_ENDPOINTS.healthcare.surgeries, this.otForm, () => this.loadTabData('ot'));
  }
  createMedicine(): void {
    const payload = {
      ...this.medForm,
      purchasePrice: Number(this.medForm.purchasePrice || 0),
      sellingPrice: Number(this.medForm.sellingPrice || 0),
      stockQty: Number(this.medForm.stockQty || 0),
    };
    this.submitPost(API_ENDPOINTS.healthcare.medicines, payload, () => this.loadTabData('pharmacy'));
  }
  dispenseMedicine(): void {
    const payload = {
      patientId: this.dispenseForm.patientId,
      medicineId: this.dispenseForm.medicineId,
      quantity: Number(this.dispenseForm.quantity || 1),
    };
    this.submitPost(API_ENDPOINTS.healthcare.dispenseMedicine, payload, () => this.loadTabData('pharmacy'));
  }
  createLabOrder(): void {
    const payload = {
      patientId: this.labForm.patientId,
      testName: this.labForm.testName,
      category: this.labForm.sampleType || 'PATHOLOGY',
      price: Number(this.labForm.price || 0),
    };
    this.submitPost(API_ENDPOINTS.healthcare.labOrders, payload, () => this.loadTabData('diagnostics'));
  }
  verifyLabResult(order: any): void {
    const val = window.prompt(`Enter result for ${order.testName}:`, 'Normal / Within Reference Range');
    if (!val?.trim()) return;
    this.http.patch(API_ENDPOINTS.healthcare.labResult(order.id), { resultValue: val.trim(), status: 'VERIFIED' }).subscribe({
      next: () => {
        this.successMsg = `Lab result published for ${order.testName}.`;
        this.loadTabData('diagnostics');
      },
      error: (err) => {
        const msg = err?.error?.message;
        this.errorMsg = Array.isArray(msg) ? msg.join(' • ') : (msg || 'Failed to publish lab result');
      },
    });
  }
  createBill(): void {
    const amt = Number(this.billForm.amount || 0);
    const payload = {
      patientId: this.billForm.patientId,
      billCategory: this.billForm.billCategory,
      subtotal: amt,
      items: [{ label: this.billForm.itemLabel, amount: amt }],
    };
    this.submitPost(API_ENDPOINTS.healthcare.bills, payload, () => this.loadTabData('billing'));
  }
  payFullBill(bill: any): void {
    const remaining = Math.max(0, Number(bill.totalAmount) - Number(bill.paidAmount || 0));
    const paymentMethod = this.isPatientRole() ? 'ONLINE' : 'CASH';
    const gatewayReference = paymentMethod === 'ONLINE' ? `GW-${Date.now().toString().slice(-6)}` : undefined;
    this.http.patch(API_ENDPOINTS.healthcare.billPay(bill.id), { amount: remaining, paymentMethod, gatewayReference }).subscribe({
      next: () => {
        this.successMsg = `Payment recorded (${paymentMethod}) for ${bill.invoiceNo}.`;
        this.loadTabData('billing');
      },
      error: (err) => (this.errorMsg = err?.error?.message || 'Payment failed'),
    });
  }

  filteredPatients(): any[] {
    const q = this.apptPatientSearch.trim().toLowerCase();
    if (!q) return this.patients;
    return this.patients.filter(
      (p) =>
        (p.fullName || '').toLowerCase().includes(q) ||
        (p.phone || '').toLowerCase().includes(q) ||
        (p.mrn || '').toLowerCase().includes(q),
    );
  }

  openAppointmentReceipt(a: any): void {
    this.activeReceipt = {
      receiptNo: a.receiptNumber || `TKN-${a.tokenNumber}`,
      patientName: a.patient?.fullName || '-',
      mrn: a.patient?.mrn || '-',
      category: `OPD Consultation (${a.doctorName || 'Doctor'})`,
      paymentMethod: a.paymentMode || 'CASH',
      paidAmount: Number(a.consultationFee || 0),
      totalAmount: Number(a.consultationFee || 0),
      status: a.paymentStatus || 'PAID',
      tokenNumber: a.tokenNumber,
      slot: `${a.appointmentDate} ${a.timeSlot}`,
    };
  }

  triggerWindowPrint(): void {
    window.print();
  }

  printReceipt(bill: any): void {
    this.activeReceipt = {
      receiptNo: bill.invoiceNo,
      patientName: bill.patient?.fullName || '-',
      mrn: bill.patient?.mrn || '-',
      category: bill.billCategory || 'HOSPITAL BILL',
      paymentMethod: bill.paymentMethod || 'CASH',
      paidAmount: Number(bill.paidAmount || 0),
      totalAmount: Number(bill.totalAmount || 0),
      status: bill.status || 'PAID',
    };
  }
  createBloodUnit(): void {
    this.submitPost(API_ENDPOINTS.healthcare.bloodBank, this.bloodForm, () => this.loadTabData('support'));
  }
}
