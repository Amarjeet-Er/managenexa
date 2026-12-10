import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, Input, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../auth/services/auth.service';
import { API_ENDPOINTS } from '../core/api-endpoints';
import { ToastService } from '../shared/services/toast.service';
import { AccountantPayrollComponent } from './accountant-payroll.component';
import { MyPayslipsCardComponent } from './my-payslips-card.component';
import { HospitalMeetingsComponent } from './hospital-meetings.component';

export type StaffRoleMode = 'receptionist' | 'pharmacist' | 'lab' | 'accountant';

@Component({
  selector: 'app-hospital-staff-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule, AccountantPayrollComponent, MyPayslipsCardComponent, HospitalMeetingsComponent],
  template: `
    <div class="mn-hs-wrap">
      <!-- Multi-Hospital Switcher -->
      <div class="mn-hs-context-bar">
        <div class="mn-hs-context-left">
          <span class="mn-hs-badge">{{ roleTitle() }}</span>
          <div>
            <strong>{{ overview?.hospitalContext?.organizationName || auth.currentUser()?.organizationName }}</strong>
            <small>{{ overview?.hospitalContext?.subType || 'Hospital' }} &bull; {{ auth.currentUser()?.branchName || 'Main Branch' }}</small>
          </div>
        </div>
        <div class="mn-hs-context-right">
          @if (hospitals.length > 0) {
            <select class="mn-hs-select" [ngModel]="selectedHospitalId" (ngModelChange)="switchHospital($event)" [disabled]="switching">
              @for (h of hospitals; track h.organizationId) {
                <option [value]="h.organizationId">{{ h.organizationName }} ({{ h.subType }})</option>
              }
            </select>
          }
          @if (loading) { <span class="mn-hs-spinner" aria-label="Loading"></span> }
        </div>
      </div>

      @if (loading) {
        <div class="mn-hs-loading-bar" aria-label="Loading"><span></span></div>
      }

      <!-- ═══════════════════════ RECEPTIONIST ═══════════════════════ -->
      @if (mode === 'receptionist') {
        @if (activeTab === 'overview') {
          <div class="mn-hs-kpi-grid">
            <div class="mn-hs-kpi is-blue" (click)="go('receptionist/patients')"><span>Total Registered Patients</span><strong>{{ overview?.summary?.totalRegisteredPatients ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-teal" (click)="go('receptionist/appointments')"><span>Today's Appointments</span><strong>{{ overview?.summary?.todayAppointments ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-amber" (click)="go('receptionist/appointments')"><span>Pending Appointments</span><strong>{{ overview?.summary?.pendingAppointments ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-green" (click)="go('receptionist/registration')"><span>New Registrations</span><strong>{{ overview?.summary?.newPatientRegistrations ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-teal" (click)="go('receptionist/checkin')"><span>Checked-in Patients</span><strong>{{ overview?.summary?.checkedInPatients ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-amber" (click)="go('receptionist/queue')"><span>Waiting Patients</span><strong>{{ overview?.summary?.waitingPatients ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-red" (click)="go('receptionist/appointments')"><span>Cancelled Appointments</span><strong>{{ overview?.summary?.cancelledAppointments ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-indigo" (click)="go('receptionist/opd')"><span>Today's OPD Bookings</span><strong>{{ overview?.summary?.todayOpdBookings ?? 0 }}</strong></div>
          </div>
        }

        @if (activeTab === 'overview' || activeTab === 'checkin' || activeTab === 'tokens' || activeTab === 'queue' || activeTab === 'appointments' || activeTab === 'calendar') {
          <div class="mn-hs-card">
            <div class="mn-hs-head">
              <div><h3>Appointment Queue, Check-in &amp; Token Management</h3><p>Check-in patients, generate tokens, call next, reschedule, or cancel.</p></div>
              <div class="mn-hs-controls">
                <input class="mn-hs-input" [(ngModel)]="searchTerm" placeholder="Search patient, token..." />
                <button type="button" class="mn-hs-btn-primary" (click)="openModal('bookAppt')">+ Book Appointment</button>
              </div>
            </div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Token</th><th>Patient</th><th>Date &amp; Slot</th><th>Doctor</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  @for (a of filterRows(overview?.queue || []); track a.id) {
                    <tr>
                      <td><code>#{{ a.tokenNumber }}</code></td>
                      <td><strong>{{ a.patient?.fullName }}</strong><small>{{ a.patient?.mrn }}</small></td>
                      <td>{{ a.appointmentDate }} &bull; {{ a.timeSlot }}</td>
                      <td>{{ a.doctorName || 'Duty Doctor' }}</td>
                      <td><span [class]="badgeClass(a.status)">{{ a.status }}</span></td>
                      <td class="mn-hs-actions">
                        <button type="button" class="mn-hs-btn-teal" (click)="updateAppt(a, 'CHECKED_IN')">Check-in</button>
                        <button type="button" class="mn-hs-btn-sm" (click)="updateAppt(a, 'IN_CONSULTATION')">Call Next</button>
                        <button type="button" class="mn-hs-btn-sm" (click)="rescheduleAppt(a)">Reschedule</button>
                        <button type="button" class="mn-hs-btn-danger" (click)="updateAppt(a, 'CANCELLED')">Cancel</button>
                      </td>
                    </tr>
                  } @empty { <tr><td colspan="6" class="mn-hs-empty">No appointments in queue.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'registration' || activeTab === 'patients') {
          <div class="mn-hs-card">
            <div class="mn-hs-head">
              <div><h3>Patient Registration &amp; Directory ({{ filterRows(patients).length }})</h3><p>Duplicate-safe registration &amp; basic edits. Clinical notes &amp; deletion are restricted.</p></div>
              <div class="mn-hs-controls">
                <input class="mn-hs-input" [(ngModel)]="searchTerm" placeholder="Search MRN, name, phone..." />
                <button type="button" class="mn-hs-btn-primary" (click)="openModal('regPatient')">+ Register Patient</button>
              </div>
            </div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>MRN</th><th>Name</th><th>Phone</th><th>Gender</th><th>Action</th></tr></thead>
                <tbody>
                  @for (p of filterRows(patients); track p.id) {
                    <tr>
                      <td><code>{{ p.mrn }}</code></td><td><strong>{{ p.fullName }}</strong></td><td>{{ p.phone }}</td><td>{{ p.gender || '—' }}</td>
                      <td><button type="button" class="mn-hs-btn-sm" (click)="editRecPatient(p)">Edit Basic</button></td>
                    </tr>
                  } @empty { <tr><td colspan="5" class="mn-hs-empty">No patients registered.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'opd') {
          <div class="mn-hs-card">
            <div class="mn-hs-head"><div><h3>OPD Registration &amp; Slips ({{ opdSlips.length }})</h3></div><button type="button" class="mn-hs-btn-primary" (click)="openModal('opdSlip')">+ New OPD Slip</button></div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Slip #</th><th>Token</th><th>Patient</th><th>Department &amp; Doctor</th><th>Action</th></tr></thead>
                <tbody>
                  @for (s of opdSlips; track s.id) {
                    <tr><td><code>{{ s.slipNo }}</code></td><td>#{{ s.tokenNumber }}</td><td><strong>{{ s.patientName }}</strong></td><td>{{ s.department }} &bull; {{ s.doctorName }}</td><td><button type="button" class="mn-hs-btn-sm" (click)="printSlip()">Print Slip</button></td></tr>
                  } @empty { <tr><td colspan="5" class="mn-hs-empty">No OPD slips generated today.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'doctors') {
          <div class="mn-hs-card">
            <div class="mn-hs-head"><div><h3>Doctor Availability ({{ (overview?.doctors || []).length }})</h3></div></div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Doctor</th><th>Department</th><th>Status</th></tr></thead>
                <tbody>@for (d of overview?.doctors || []; track d.id) { <tr><td><strong>{{ d.name }}</strong></td><td>{{ d.department }}</td><td><span class="mn-hs-status is-ok">{{ d.status }}</span></td></tr> }</tbody>
              </table>
            </div>
          </div>
        }
      }

      <!-- ═══════════════════════ PHARMACIST ═══════════════════════ -->
      @if (mode === 'pharmacist') {
        @if (activeTab === 'overview') {
          <div class="mn-hs-kpi-grid">
            <div class="mn-hs-kpi is-blue" (click)="go('pharmacist/medicines')"><span>Total Medicines</span><strong>{{ overview?.summary?.totalMedicines ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-green" (click)="go('pharmacist/inventory')"><span>Available Medicines</span><strong>{{ overview?.summary?.availableMedicines ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-amber" (click)="go('pharmacist/stock')"><span>Low Stock Medicines</span><strong>{{ overview?.summary?.lowStockMedicines ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-red" (click)="go('pharmacist/stock')"><span>Out of Stock</span><strong>{{ overview?.summary?.outOfStockMedicines ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-red" (click)="go('pharmacist/expiry')"><span>Expired Medicines</span><strong>{{ overview?.summary?.expiredMedicines ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-teal" (click)="go('pharmacist/prescriptions')"><span>Today's Prescriptions</span><strong>{{ overview?.summary?.todayPrescriptions ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-indigo" (click)="go('pharmacist/purchases')"><span>Pending Orders</span><strong>{{ overview?.summary?.pendingMedicineOrders ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-green" (click)="go('pharmacist/sales')"><span>Today's Pharmacy Sales</span><strong>₹{{ overview?.summary?.todayPharmacySales ?? 0 }}</strong></div>
          </div>
        }

        @if (activeTab === 'overview' || activeTab === 'prescriptions') {
          <div class="mn-hs-card">
            <div class="mn-hs-head"><div><h3>Authorized Doctor Prescriptions ({{ (overview?.approvedPrescriptions || []).length }})</h3><p>View-only approved prescriptions. Cannot modify doctor-approved dosage.</p></div></div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Rx #</th><th>Patient</th><th>Medicines</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  @for (rx of overview?.approvedPrescriptions || []; track rx.id) {
                    <tr>
                      <td><code>{{ rx.rxNumber }}</code></td><td><strong>{{ rx.patientName }}</strong></td>
                      <td>@for (m of rx.medicines || []; track $index) { <span>{{ m.name }} ({{ m.dosage }})<br /></span> }</td>
                      <td><span class="mn-hs-status is-ok">Approved</span></td>
                      <td><button type="button" class="mn-hs-btn-teal" (click)="openDispenseFromRx(rx)">Dispense</button></td>
                    </tr>
                  } @empty { <tr><td colspan="5" class="mn-hs-empty">No finalized prescriptions available.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'inventory' || activeTab === 'medicines' || activeTab === 'stock' || activeTab === 'expiry') {
          <div class="mn-hs-card">
            <div class="mn-hs-head">
              <div><h3>Medicine Inventory, Stock &amp; Expiry ({{ filterRows(overview?.medicines || []).length }})</h3></div>
              <div class="mn-hs-controls">
                <input class="mn-hs-input" [(ngModel)]="searchTerm" placeholder="Search medicine, batch..." />
                <button type="button" class="mn-hs-btn-primary" (click)="openModal('addMedicine')">+ Add Medicine</button>
              </div>
            </div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Medicine</th><th>Batch</th><th>Expiry</th><th>Stock</th><th>Price</th><th>Action</th></tr></thead>
                <tbody>
                  @for (m of filterRows(overview?.medicines || []); track m.id) {
                    <tr>
                      <td><strong>{{ m.name }}</strong><small>{{ m.dosageForm }}</small></td><td><code>{{ m.batchNumber }}</code></td><td>{{ m.expiryDate }}</td>
                      <td><span [class]="m.stockQty <= m.reorderLevel ? 'mn-hs-status is-warn' : 'mn-hs-status is-ok'">{{ m.stockQty }}</span></td>
                      <td>₹{{ m.sellingPrice }}</td>
                      <td><button type="button" class="mn-hs-btn-teal" (click)="openDispenseMed(m)">Dispense</button></td>
                    </tr>
                  } @empty { <tr><td colspan="6" class="mn-hs-empty">No medicines in inventory.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'dispensing' || activeTab === 'sales' || activeTab === 'billing') {
          <div class="mn-hs-card">
            <div class="mn-hs-head"><div><h3>Dispensing History &amp; Pharmacy Receipts ({{ (overview?.dispenseLogs || []).length }})</h3></div><button type="button" class="mn-hs-btn-sm" (click)="printSlip()">Print</button></div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Receipt #</th><th>Medicine</th><th>Patient</th><th>Qty / Type</th><th>Amount</th></tr></thead>
                <tbody>
                  @for (d of overview?.dispenseLogs || []; track d.id) {
                    <tr><td><code>{{ d.receiptNo }}</code></td><td><strong>{{ d.medicineName }}</strong></td><td>{{ d.patientName }}</td><td>{{ d.quantity }} ({{ d.dispenseType }})</td><td>₹{{ d.amount }}</td></tr>
                  } @empty { <tr><td colspan="5" class="mn-hs-empty">No dispensing records yet.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'categories' || activeTab === 'suppliers' || activeTab === 'purchases') {
          <div class="mn-hs-card">
            <div class="mn-hs-head"><div><h3>{{ activeTab | titlecase }} Management</h3></div><button type="button" class="mn-hs-btn-primary" (click)="openModal('pharmMeta')">+ Add Entry</button></div>
            <p style="font-size:13px;color:#64748b;">Categories: {{ (overview?.categories || []).join(', ') }} &bull; Suppliers: {{ (overview?.suppliers || []).length }} &bull; Purchase Orders: {{ (overview?.purchaseOrders || []).length }}</p>
          </div>
        }
      }

      <!-- ═══════════════════════ LAB TECHNICIAN ═══════════════════════ -->
      @if (mode === 'lab') {
        @if (activeTab === 'overview') {
          <div class="mn-hs-kpi-grid">
            <div class="mn-hs-kpi is-blue" (click)="go('lab/tests')"><span>Total Lab Tests</span><strong>{{ overview?.summary?.totalLabTests ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-teal" (click)="go('lab/requests')"><span>Today's Test Requests</span><strong>{{ overview?.summary?.todayTestRequests ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-amber" (click)="go('lab/requests')"><span>Pending Tests</span><strong>{{ overview?.summary?.pendingTests ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-blue" (click)="go('lab/sample-collection')"><span>Sample Collection</span><strong>{{ overview?.summary?.sampleCollection ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-indigo" (click)="go('lab/processing')"><span>Tests In Progress</span><strong>{{ overview?.summary?.testsInProgress ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-green" (click)="go('lab/results')"><span>Completed Tests</span><strong>{{ overview?.summary?.completedTests ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-amber" (click)="go('lab/reports-list')"><span>Pending Reports</span><strong>{{ overview?.summary?.pendingReports ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-green" (click)="go('lab/verification')"><span>Uploaded Reports</span><strong>{{ overview?.summary?.uploadedReports ?? 0 }}</strong></div>
          </div>
        }

        @if (activeTab === 'overview' || activeTab === 'requests' || activeTab === 'tests' || activeTab === 'processing' || activeTab === 'results' || activeTab === 'reports-list' || activeTab === 'verification') {
          <div class="mn-hs-card">
            <div class="mn-hs-head">
              <div><h3>Lab Test Requests, Processing &amp; Reports ({{ filterRows(overview?.labOrders || []).length }})</h3></div>
              <div class="mn-hs-controls">
                <input class="mn-hs-input" [(ngModel)]="searchTerm" placeholder="Search test, patient..." />
                <button type="button" class="mn-hs-btn-primary" (click)="openModal('collectSample')">+ Collect Sample</button>
              </div>
            </div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Test</th><th>Patient</th><th>Result</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  @for (l of filterRows(overview?.labOrders || []); track l.id) {
                    <tr>
                      <td><strong>{{ l.testName }}</strong><small>{{ l.category || 'Pathology' }}</small></td>
                      <td>{{ l.patient?.fullName }}</td>
                      <td>{{ l.resultSummary || 'Pending' }}</td>
                      <td><span [class]="badgeClass(l.status)">{{ l.status }}</span></td>
                      <td class="mn-hs-actions">
                        <button type="button" class="mn-hs-btn-sm" (click)="updateLab(l, 'In Progress')">Accept / Start</button>
                        <button type="button" class="mn-hs-btn-teal" (click)="openLabResult(l)">Enter Result</button>
                        <button type="button" class="mn-hs-btn-sm" (click)="updateLab(l, 'Verified')">Verify</button>
                        <button type="button" class="mn-hs-btn-danger" (click)="rejectLab(l)">Reject</button>
                      </td>
                    </tr>
                  } @empty { <tr><td colspan="5" class="mn-hs-empty">No lab test requests found.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'sample-collection' || activeTab === 'samples') {
          <div class="mn-hs-card">
            <div class="mn-hs-head"><div><h3>Sample Collection &amp; Tracking ({{ (overview?.samples || []).length }})</h3></div><button type="button" class="mn-hs-btn-primary" (click)="openModal('collectSample')">+ Record Sample</button></div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Sample ID</th><th>Patient</th><th>Type</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  @for (s of overview?.samples || []; track s.id) {
                    <tr><td><code>{{ s.sampleId }}</code></td><td>{{ s.patientName }}</td><td>{{ s.sampleType }}</td><td><span [class]="badgeClass(s.status)">{{ s.status }}</span></td><td>@if (s.status !== 'Rejected') { <button type="button" class="mn-hs-btn-danger" (click)="rejectSample(s)">Reject</button> }</td></tr>
                  } @empty { <tr><td colspan="5" class="mn-hs-empty">No samples collected yet.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'equipment' || activeTab === 'categories') {
          <div class="mn-hs-card">
            <div class="mn-hs-head"><div><h3>Lab Equipment &amp; Test Categories</h3></div></div>
            <p style="font-size:13px;color:#64748b;">Categories: {{ (overview?.testCategories || []).join(', ') }} &bull; Equipment Logged: {{ (overview?.equipment || []).length }}</p>
          </div>
        }
      }

      <!-- ═══════════════════════ ACCOUNTANT / BILLING ═══════════════════════ -->
      @if (mode === 'accountant') {
        @if (activeTab === 'overview') {
          <div class="mn-hs-kpi-grid">
            <div class="mn-hs-kpi is-blue" (click)="go('accountant/invoices')"><span>Total Billed</span><strong>₹{{ overview?.summary?.totalBilled ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-green" (click)="go('accountant/collections')"><span>Total Collected</span><strong>₹{{ overview?.summary?.totalCollected ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-teal" (click)="go('accountant/collections')"><span>Cash Collected</span><strong>₹{{ overview?.summary?.cashCollected ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-indigo" (click)="go('accountant/collections')"><span>Online Collected</span><strong>₹{{ overview?.summary?.onlineCollected ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-amber" (click)="go('accountant/invoices')"><span>Pending Receivables</span><strong>₹{{ overview?.summary?.pendingReceivables ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-blue" (click)="go('accountant/invoices')"><span>Today's Invoices</span><strong>{{ overview?.summary?.todayInvoices ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-amber" (click)="go('accountant/claims')"><span>Pending TPA Claims</span><strong>{{ overview?.summary?.pendingClaims ?? 0 }}</strong></div>
            <div class="mn-hs-kpi is-red" (click)="go('accountant/expenses')"><span>Total Expenses</span><strong>₹{{ overview?.summary?.totalExpenses ?? 0 }}</strong></div>
          </div>
        }

        @if (activeTab === 'overview' || activeTab === 'invoices' || activeTab === 'collections') {
          <div class="mn-hs-card">
            <div class="mn-hs-head">
              <div><h3>Hospital Invoices &amp; Collections ({{ filterRows(overview?.bills || []).length }})</h3></div>
              <div class="mn-hs-controls">
                <input class="mn-hs-input" [(ngModel)]="searchTerm" placeholder="Search invoice, patient..." />
                <button type="button" class="mn-hs-btn-primary" (click)="openModal('createBill')">+ Generate Invoice</button>
              </div>
            </div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Invoice #</th><th>Patient</th><th>Category</th><th>Paid / Total</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  @for (b of filterRows(overview?.bills || []); track b.id) {
                    <tr>
                      <td><code>{{ b.invoiceNo }}</code></td><td><strong>{{ b.patient?.fullName }}</strong></td><td>{{ b.billCategory }}</td>
                      <td>₹{{ b.paidAmount }} / ₹{{ b.totalAmount }}</td><td><span [class]="badgeClass(b.status)">{{ b.status }}</span></td>
                      <td>@if (b.status !== 'PAID') { <button type="button" class="mn-hs-btn-teal" (click)="payBill(b)">Record Payment</button> }</td>
                    </tr>
                  } @empty { <tr><td colspan="6" class="mn-hs-empty">No invoices found.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'claims') {
          <div class="mn-hs-card">
            <div class="mn-hs-head"><div><h3>Insurance &amp; TPA Claims ({{ (overview?.claims || []).length }})</h3></div></div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Claim #</th><th>Patient</th><th>Provider</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  @for (c of overview?.claims || []; track c.id) {
                    <tr><td><code>{{ c.claimNumber }}</code></td><td>{{ c.patient?.fullName }}</td><td>{{ c.providerName }}</td><td>₹{{ c.claimAmount }}</td><td><span [class]="badgeClass(c.status)">{{ c.status }}</span></td></tr>
                  } @empty { <tr><td colspan="5" class="mn-hs-empty">No claims submitted.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'expenses') {
          <div class="mn-hs-card">
            <div class="mn-hs-head"><div><h3>Hospital Expenses &amp; Ledger ({{ (overview?.expenses || []).length }})</h3></div><button type="button" class="mn-hs-btn-primary" (click)="openModal('addExpense')">+ Add Expense</button></div>
            <div class="mn-hs-table-wrap">
              <table class="mn-hs-table">
                <thead><tr><th>Voucher</th><th>Title</th><th>Category</th><th>Amount</th><th>Date</th></tr></thead>
                <tbody>
                  @for (e of overview?.expenses || []; track e.id) {
                    <tr><td><code>{{ e.voucherNo }}</code></td><td><strong>{{ e.title }}</strong></td><td>{{ e.category }}</td><td>₹{{ e.amount }}</td><td>{{ e.expenseDate }}</td></tr>
                  } @empty { <tr><td colspan="5" class="mn-hs-empty">No expenses recorded.</td></tr> }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (activeTab === 'overview' || activeTab.startsWith('payroll') || activeTab.startsWith('salary') || activeTab === 'generate-salary' || activeTab === 'attendance-deductions' || activeTab === 'bonuses') {
          <app-accountant-payroll [activeTab]="activeTab" [hospitalId]="selectedHospitalId" />
        }
      }

      <!-- SHARED: NOTIFICATIONS, REPORTS, PROFILE, SETTINGS -->
      @if (activeTab === 'notifications') {
        <div class="mn-hs-card">
          <div class="mn-hs-head"><div><h3>Notifications</h3></div></div>
          @for (n of overview?.notifications || []; track n.id) {
            <div style="padding:10px;border-bottom:1px solid #e2e8f0;"><strong>{{ n.title }}</strong><p style="margin:2px 0 0;font-size:12.5px;color:#64748b;">{{ n.message }}</p></div>
          } @empty { <div class="mn-hs-empty">No notifications found.</div> }
        </div>
        <app-my-payslips-card />
        <app-hospital-meetings [canManage]="false" />
      }

      @if (activeTab === 'my-payroll') {
        <app-my-payslips-card />
        <app-hospital-meetings [canManage]="false" />
      }

      @if (activeTab === 'reports') {
        <div class="mn-hs-card">
          <div class="mn-hs-head"><div><h3>{{ roleTitle() }} Reports</h3><p>{{ overview?.hospitalContext?.organizationName }}</p></div><button type="button" class="mn-hs-btn-primary" (click)="printSlip()">Print Report</button></div>
          <pre style="font-size:12px;background:#f8fafc;padding:12px;border-radius:10px;overflow:auto;">{{ overview?.summary | json }}</pre>
        </div>
      }

      @if (activeTab === 'profile' || activeTab === 'settings') {
        <div class="mn-hs-card">
          <div class="mn-hs-head"><div><h3>My Profile &amp; Hospital Settings</h3><p>Verified account details assigned by Hospital Admin.</p></div></div>
          @if (activeTab === 'profile') {
            <div class="mn-hs-form" style="margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--mn-border-color,#e2e8f0);">
              <div class="mn-hs-field"><label>Full Name</label><input class="mn-hs-input" [ngModel]="profileForm.fullName" name="hsFull" readonly disabled /></div>
              <div class="mn-hs-field"><label>Email</label><input class="mn-hs-input" [ngModel]="profileForm.email" name="hsEmail" readonly disabled /></div>
              <div class="mn-hs-field"><label>Phone</label><input class="mn-hs-input" [ngModel]="profileForm.phone || '—'" name="hsPhone" readonly disabled /></div>
              <div class="mn-hs-field"><label>Assigned Role</label><input class="mn-hs-input" [ngModel]="profileForm.roleName" name="hsRole" readonly disabled /></div>
              <div class="mn-hs-field"><label>Hospital &amp; Branch</label><input class="mn-hs-input" [ngModel]="profileForm.hospitalName + ' • ' + profileForm.branchName" name="hsHosp" readonly disabled /></div>
            </div>
          }
          <form class="mn-hs-form" (ngSubmit)="saveProfile()">
            <div class="mn-hs-field"><label>Designation</label><input class="mn-hs-input" [(ngModel)]="profileForm.designation" name="hsDesig" /></div>
            <div class="mn-hs-field"><label>Department</label><input class="mn-hs-input" [(ngModel)]="profileForm.department" name="hsDept" /></div>
            <div class="mn-hs-field"><label>Shift Timings</label><input class="mn-hs-input" [(ngModel)]="profileForm.shiftTimings" name="hsShift" /></div>
            <div class="mn-hs-form-actions"><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Save Profile</button></div>
          </form>
        </div>
        @if (activeTab === 'profile') {
          <app-my-payslips-card />
        }
      }

      <!-- MODALS -->
      @if (activeModal) {
        <div class="mn-hs-modal-backdrop" (click)="closeModal()">
          <div class="mn-hs-modal-card" (click)="$event.stopPropagation()">
            <div class="mn-hs-head"><h3>{{ modalTitle() }}</h3><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Close</button></div>

            @if (activeModal === 'regPatient') {
              <form class="mn-hs-form" (ngSubmit)="saveRecPatient()">
                <div class="mn-hs-field"><label>Full Name *</label><input class="mn-hs-input" [(ngModel)]="pForm.fullName" name="rpName" required /></div>
                <div class="mn-hs-field"><label>Phone *</label><input class="mn-hs-input" [(ngModel)]="pForm.phone" name="rpPhone" required /></div>
                <div class="mn-hs-field"><label>Gender</label><select class="mn-hs-select" [(ngModel)]="pForm.gender" name="rpGen"><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
                <div class="mn-hs-field"><label>Email</label><input class="mn-hs-input" [(ngModel)]="pForm.email" name="rpEmail" /></div>
                <div class="mn-hs-form-actions"><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Save Patient</button></div>
              </form>
            }

            @if (activeModal === 'bookAppt') {
              <form class="mn-hs-form" (ngSubmit)="saveAppt()">
                <div class="mn-hs-field"><label>Patient *</label><select class="mn-hs-select" [(ngModel)]="aForm.patientId" name="apPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-hs-field"><label>Date *</label><input class="mn-hs-input" type="date" [(ngModel)]="aForm.appointmentDate" name="apDate" required /></div>
                <div class="mn-hs-field"><label>Time Slot *</label><input class="mn-hs-input" [(ngModel)]="aForm.timeSlot" name="apSlot" required /></div>
                <div class="mn-hs-field"><label>Doctor Name</label><input class="mn-hs-input" [(ngModel)]="aForm.doctorName" name="apDoc" /></div>
                <div class="mn-hs-form-actions"><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Book Appointment</button></div>
              </form>
            }

            @if (activeModal === 'opdSlip') {
              <form class="mn-hs-form" (ngSubmit)="saveOpdSlip()">
                <div class="mn-hs-field"><label>Patient *</label><select class="mn-hs-select" [(ngModel)]="opdForm.patientId" name="opPat" required>@for (p of patients; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-hs-field"><label>Department *</label><input class="mn-hs-input" [(ngModel)]="opdForm.department" name="opDept" required /></div>
                <div class="mn-hs-field"><label>Doctor *</label><input class="mn-hs-input" [(ngModel)]="opdForm.doctorName" name="opDoc" required /></div>
                <div class="mn-hs-form-actions"><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Generate Slip</button></div>
              </form>
            }

            @if (activeModal === 'addMedicine') {
              <form class="mn-hs-form" (ngSubmit)="saveMedicine()">
                <div class="mn-hs-field"><label>Medicine Name *</label><input class="mn-hs-input" [(ngModel)]="medForm.name" name="mdName" required /></div>
                <div class="mn-hs-field"><label>Batch Number *</label><input class="mn-hs-input" [(ngModel)]="medForm.batchNumber" name="mdBatch" required /></div>
                <div class="mn-hs-field"><label>Expiry Date *</label><input class="mn-hs-input" type="date" [(ngModel)]="medForm.expiryDate" name="mdExp" required /></div>
                <div class="mn-hs-field"><label>Stock Qty *</label><input class="mn-hs-input" type="number" [(ngModel)]="medForm.stockQty" name="mdQty" required /></div>
                <div class="mn-hs-field"><label>Selling Price (₹) *</label><input class="mn-hs-input" type="number" [(ngModel)]="medForm.sellingPrice" name="mdPrice" required /></div>
                <div class="mn-hs-form-actions"><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Add Medicine</button></div>
              </form>
            }

            @if (activeModal === 'dispense') {
              <form class="mn-hs-form" (ngSubmit)="saveDispense()">
                <div class="mn-hs-field"><label>Medicine *</label><select class="mn-hs-select" [(ngModel)]="dispForm.medicineId" name="dpMed" required>@for (m of overview?.medicines || []; track m.id) { <option [value]="m.id">{{ m.name }} (Stock: {{ m.stockQty }})</option> }</select></div>
                <div class="mn-hs-field"><label>Patient Name *</label><input class="mn-hs-input" [(ngModel)]="dispForm.patientName" name="dpPat" required /></div>
                <div class="mn-hs-field"><label>Quantity *</label><input class="mn-hs-input" type="number" [(ngModel)]="dispForm.quantity" name="dpQty" min="1" required /></div>
                <div class="mn-hs-field"><label><input type="checkbox" [(ngModel)]="dispForm.partial" name="dpPart" /> Partial Dispense</label></div>
                <div class="mn-hs-form-actions"><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Dispense &amp; Receipt</button></div>
              </form>
            }

            @if (activeModal === 'pharmMeta') {
              <form class="mn-hs-form" (ngSubmit)="savePharmMeta()">
                <div class="mn-hs-field"><label>Name / Title *</label><input class="mn-hs-input" [(ngModel)]="metaForm.name" name="pmName" required /></div>
                <div class="mn-hs-field"><label>Notes / Phone</label><input class="mn-hs-input" [(ngModel)]="metaForm.notes" name="pmNotes" /></div>
                <div class="mn-hs-form-actions"><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Save</button></div>
              </form>
            }

            @if (activeModal === 'collectSample') {
              <form class="mn-hs-form" (ngSubmit)="saveSample()">
                <div class="mn-hs-field"><label>Patient Name *</label><input class="mn-hs-input" [(ngModel)]="sampleForm.patientName" name="smPat" required /></div>
                <div class="mn-hs-field"><label>Sample Type *</label><select class="mn-hs-select" [(ngModel)]="sampleForm.sampleType" name="smType"><option value="Blood">Blood</option><option value="Urine">Urine</option><option value="Swab">Swab</option><option value="Biopsy">Biopsy</option></select></div>
                <div class="mn-hs-form-actions"><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Record Sample</button></div>
              </form>
            }

            @if (activeModal === 'labResult') {
              <form class="mn-hs-form" (ngSubmit)="saveLabResult()">
                <div class="mn-hs-field" style="grid-column:1/-1"><label>Result Summary *</label><input class="mn-hs-input" [(ngModel)]="labResForm.resultSummary" name="lrSum" required /></div>
                <div class="mn-hs-field" style="grid-column:1/-1"><label>Observations / Remarks</label><input class="mn-hs-input" [(ngModel)]="labResForm.remarks" name="lrRem" /></div>
                <div class="mn-hs-form-actions"><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Submit Result</button></div>
              </form>
            }

            @if (activeModal === 'createBill') {
              <form class="mn-hs-form" (ngSubmit)="saveBill()">
                <div class="mn-hs-field"><label>Patient *</label><select class="mn-hs-select" [(ngModel)]="billForm.patientId" name="blPat" required>@for (p of overview?.patients || []; track p.id) { <option [value]="p.id">{{ p.fullName }} ({{ p.mrn }})</option> }</select></div>
                <div class="mn-hs-field"><label>Category</label><select class="mn-hs-select" [(ngModel)]="billForm.billCategory" name="blCat"><option value="OPD">OPD</option><option value="IPD">IPD</option><option value="PHARMACY">PHARMACY</option><option value="LAB">LAB</option></select></div>
                <div class="mn-hs-field"><label>Amount (₹) *</label><input class="mn-hs-input" type="number" [(ngModel)]="billForm.amount" name="blAmt" required /></div>
                <div class="mn-hs-form-actions"><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Generate Invoice</button></div>
              </form>
            }

            @if (activeModal === 'addExpense') {
              <form class="mn-hs-form" (ngSubmit)="saveExpense()">
                <div class="mn-hs-field"><label>Title *</label><input class="mn-hs-input" [(ngModel)]="expForm.title" name="exTitle" required /></div>
                <div class="mn-hs-field"><label>Category</label><input class="mn-hs-input" [(ngModel)]="expForm.category" name="exCat" /></div>
                <div class="mn-hs-field"><label>Amount (₹) *</label><input class="mn-hs-input" type="number" [(ngModel)]="expForm.amount" name="exAmt" required /></div>
                <div class="mn-hs-form-actions"><button type="button" class="mn-hs-btn-sm" (click)="closeModal()">Cancel</button><button type="submit" class="mn-hs-btn-primary" [disabled]="saving">Save Expense</button></div>
              </form>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: var(--mn-font-sans, inherit); }
    .mn-hs-wrap { display: flex; flex-direction: column; gap: 18px; }
    .mn-hs-context-bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #cbd5e1); border-left: 4px solid #0284c7; border-radius: 14px; padding: 14px 18px; box-shadow: var(--mn-shadow-card, 0 2px 8px rgba(15,23,42,.04)); }
    .mn-hs-context-left { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .mn-hs-context-left strong { display: block; font-size: 15px; color: var(--mn-text-heading, #0f172a); }
    .mn-hs-context-left small { font-size: 12px; color: var(--mn-text-muted, #64748b); }
    .mn-hs-context-right { display: flex; align-items: center; gap: 10px; }
    .mn-hs-badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(2,132,199,.14); color: #0284c7; font-size: 11.5px; font-weight: 700; }
    .mn-hs-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(195px, 1fr)); gap: 14px; }
    .mn-hs-kpi { background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #e2e8f0); border-top: 3px solid #0284c7; border-radius: 14px; padding: 16px 18px; display: flex; flex-direction: column; gap: 5px; cursor: pointer; box-shadow: var(--mn-shadow-card, 0 2px 8px rgba(15,23,42,.04)); transition: transform .16s ease, box-shadow .16s ease; }
    .mn-hs-kpi:hover { transform: translateY(-2px); box-shadow: 0 10px 22px rgba(2,132,199,.12); }
    .mn-hs-kpi.is-teal { border-top-color: #0d9488; } .mn-hs-kpi.is-amber { border-top-color: #f59e0b; } .mn-hs-kpi.is-green { border-top-color: #10b981; } .mn-hs-kpi.is-red { border-top-color: #ef4444; } .mn-hs-kpi.is-indigo { border-top-color: #4f46e5; }
    .mn-hs-kpi span { font-size: 12px; font-weight: 600; color: var(--mn-text-muted, #64748b); }
    .mn-hs-kpi strong { font-size: 25px; font-weight: 800; color: var(--mn-text-heading, #0f172a); line-height: 1.15; }
    .mn-hs-card { background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #e2e8f0); border-radius: 16px; padding: 20px; box-shadow: var(--mn-shadow-card, 0 2px 10px rgba(15,23,42,.04)); }
    .mn-hs-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
    .mn-hs-head h3 { margin: 0 0 3px; font-size: 17px; font-weight: 700; color: var(--mn-text-heading, #0f172a); }
    .mn-hs-head p { margin: 0; font-size: 12.5px; color: var(--mn-text-muted, #64748b); }
    .mn-hs-controls { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .mn-hs-input, .mn-hs-select { height: 36px; padding: 0 11px; border-radius: 9px; border: 1px solid var(--mn-border-color, #cbd5e1); background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-body, #0f172a); font-size: 13px; }
    .mn-hs-table-wrap { width: 100%; overflow-x: auto; border-radius: 10px; border: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-hs-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .mn-hs-table th { text-align: left; padding: 10px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-muted, #64748b); border-bottom: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-hs-table td { padding: 11px 12px; border-bottom: 1px solid var(--mn-border-color, #f1f5f9); color: var(--mn-text-body, #334155); }
    .mn-hs-table tbody tr:hover { background: rgba(2,132,199,.04); }
    .mn-hs-table td small { display: block; font-size: 11.5px; color: var(--mn-text-muted, #64748b); margin-top: 2px; }
    .mn-hs-actions { white-space: nowrap; display: flex; gap: 5px; flex-wrap: wrap; }
    .mn-hs-btn-primary { height: 36px; padding: 0 14px; border-radius: 9px; border: none; background: linear-gradient(135deg, #0284c7, #0d9488); color: #ffffff; font-size: 12.5px; font-weight: 600; cursor: pointer; }
    .mn-hs-btn-sm { height: 30px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--mn-border-color, #cbd5e1); background: var(--mn-surface-muted, #f8fafc); color: var(--mn-text-body, #0f172a); font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-hs-btn-teal { height: 30px; padding: 0 10px; border-radius: 8px; border: none; background: #0d9488; color: #ffffff; font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-hs-btn-danger { height: 30px; padding: 0 10px; border-radius: 8px; border: 1px solid rgba(239,68,68,.35); background: rgba(239,68,68,.12); color: #ef4444; font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-hs-status { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; background: var(--mn-surface-muted, #e2e8f0); color: var(--mn-text-body, #334155); }
    .mn-hs-status.is-ok { background: rgba(16,185,129,.15); color: #10b981; }
    .mn-hs-status.is-warn { background: rgba(245,158,11,.15); color: #d97706; }
    .mn-hs-status.is-bad { background: rgba(239,68,68,.14); color: #ef4444; }
    .mn-hs-empty { text-align: center; padding: 22px; color: var(--mn-text-muted, #64748b); font-size: 13px; }
    .mn-hs-modal-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,.58); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1200; }
    .mn-hs-modal-card { width: min(680px, 100%); max-height: 90vh; overflow-y: auto; background: var(--mn-surface, #ffffff); border: 1px solid var(--mn-border-color, #cbd5e1); border-radius: 16px; padding: 22px; box-shadow: 0 24px 60px rgba(15,23,42,.25); color: var(--mn-text-body, #0f172a); }
    .mn-hs-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .mn-hs-field { display: flex; flex-direction: column; gap: 5px; }
    .mn-hs-field label { font-size: 11.5px; font-weight: 700; color: var(--mn-text-muted, #475569); }
    .mn-hs-form-actions { grid-column: 1 / -1; display: flex; justify-content: flex-end; gap: 8px; padding-top: 8px; border-top: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-hs-spinner { width: 16px; height: 16px; border: 2px solid rgba(2,132,199,.25); border-top-color: #0284c7; border-radius: 50%; display: inline-block; animation: mnHsSpin .7s linear infinite; }
    .mn-hs-loading-bar { width: 100%; height: 4px; border-radius: 999px; background: rgba(2,132,199,.15); overflow: hidden; }
    .mn-hs-loading-bar span { display: block; width: 40%; height: 100%; background: linear-gradient(90deg, #0284c7, #0d9488); border-radius: 999px; animation: mnHsSlide 1.1s ease-in-out infinite; }
    @keyframes mnHsSlide { 0% { transform: translateX(-100%); } 100% { transform: translateX(350%); } }
    @keyframes mnHsSpin { to { transform: rotate(360deg); } }
  `],
})
export class HospitalStaffWorkspaceComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);

  private hasInit = false;
  @Input() mode: StaffRoleMode = 'receptionist';
  @Input() set initialTab(tab: string | undefined) {
    if (tab && tab !== this.activeTab) {
      this.activeTab = tab;
      if (this.hasInit) this.loadAll();
    }
  }

  activeTab = 'overview';
  loading = false;
  saving = false;
  switching = false;
  searchTerm = '';
  hospitals: any[] = [];
  selectedHospitalId = '';
  overview: any = null;
  patients: any[] = [];
  opdSlips: any[] = [];

  activeModal: string | null = null;
  editingId: string | null = null;
  selectedLabId = '';

  pForm = { fullName: '', phone: '', gender: 'Male', email: '' };
  aForm = { patientId: '', appointmentDate: new Date().toISOString().slice(0, 10), timeSlot: '10:30 AM', doctorName: '' };
  opdForm = { patientId: '', department: 'General Medicine', doctorName: 'Duty Doctor' };
  medForm = { name: '', batchNumber: '', expiryDate: '', stockQty: 20, sellingPrice: 50 };
  dispForm = { medicineId: '', patientName: '', prescriptionId: '', quantity: 1, partial: false };
  metaForm = { name: '', notes: '' };
  sampleForm = { patientName: '', sampleType: 'Blood' };
  labResForm = { resultSummary: '', remarks: '' };
  billForm = { patientId: '', billCategory: 'OPD', amount: 500 };
  expForm = { title: '', category: 'Operations', amount: 500 };
  profileForm: any = { fullName: '', email: '', phone: '', roleName: '', hospitalName: '', branchName: '', departmentName: '', designation: '', department: '', shiftTimings: '' };

  ngOnInit(): void {
    this.hasInit = true;
    this.selectedHospitalId = this.auth.currentUser()?.organizationId || '';
    this.http.get<any[]>(API_ENDPOINTS.hospitalStaff.hospitals).subscribe({
      next: (r) => { this.hospitals = r || []; this.cdr.markForCheck(); },
    });
    this.loadAll();
  }

  roleTitle(): string {
    const map: Record<StaffRoleMode, string> = { receptionist: 'Receptionist', pharmacist: 'Pharmacist', lab: 'Lab Technician', accountant: 'Accountant / Billing' };
    return map[this.mode];
  }

  go(path: string): void {
    const role = this.auth.currentUser()?.role || 'staff';
    void this.router.navigateByUrl(`/${role}/${path}`);
  }

  switchHospital(organizationId: string): void {
    if (!organizationId || organizationId === this.auth.currentUser()?.organizationId) return;
    this.switching = true;
    this.http.post<any>(API_ENDPOINTS.hospitalStaff.switchHospital, { organizationId }).pipe(finalize(() => { this.switching = false; this.cdr.markForCheck(); })).subscribe({
      next: (res) => {
        this.auth.applySwitchedSession(res);
        this.selectedHospitalId = organizationId;
        this.toast.success(`Switched hospital to ${res?.user?.organization?.name || 'selected hospital'}.`);
        this.loadAll();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Switch failed.'),
    });
  }

  loadAll(): void {
    this.loading = true;
    const urlMap: Record<StaffRoleMode, string> = {
      receptionist: API_ENDPOINTS.hospitalStaff.receptionistOverview,
      pharmacist: API_ENDPOINTS.hospitalStaff.pharmacistOverview,
      lab: API_ENDPOINTS.hospitalStaff.labOverview,
      accountant: API_ENDPOINTS.hospitalStaff.accountantOverview,
    };
    this.http.get<any>(urlMap[this.mode]).pipe(finalize(() => { this.loading = false; this.cdr.markForCheck(); })).subscribe({
      next: (d) => { this.overview = d; this.cdr.markForCheck(); },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to load workspace.'),
    });
    if (this.mode === 'receptionist') {
      this.http.get<any[]>(API_ENDPOINTS.healthcare.patients).subscribe({
        next: (p) => { this.patients = p || []; this.cdr.markForCheck(); },
        error: () => undefined,
      });
      this.http.get<any[]>(API_ENDPOINTS.hospitalStaff.receptionistOpd).subscribe({
        next: (o) => { this.opdSlips = o || []; this.cdr.markForCheck(); },
        error: () => undefined,
      });
    }
    if (this.activeTab === 'profile' || this.activeTab === 'settings') {
      this.http.get<any>(API_ENDPOINTS.hospitalStaff.profile).subscribe({
        next: (r) => { if (r) { this.profileForm = { ...this.profileForm, ...r }; this.cdr.markForCheck(); } },
        error: () => undefined,
      });
    }
  }

  filterRows(rows: any[]): any[] {
    const q = this.searchTerm.trim().toLowerCase();
    return !q ? rows || [] : (rows || []).filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }

  badgeClass(s: string): string {
    const l = (s || '').toLowerCase();
    if (l.includes('complete') || l.includes('paid') || l.includes('verif') || l.includes('check')) return 'mn-hs-status is-ok';
    if (l.includes('cancel') || l.includes('reject')) return 'mn-hs-status is-bad';
    return 'mn-hs-status is-warn';
  }

  modalTitle(): string {
    const map: Record<string, string> = {
      regPatient: this.editingId ? 'Edit Basic Patient Details' : 'Register New Patient',
      bookAppt: 'Book Appointment',
      opdSlip: 'Generate OPD Slip',
      addMedicine: 'Add Medicine to Inventory',
      dispense: 'Dispense Medicine',
      pharmMeta: 'Add Category / Supplier',
      collectSample: 'Record Sample Collection',
      labResult: 'Enter Lab Test Result',
      createBill: 'Generate Hospital Invoice',
      addExpense: 'Add Hospital Expense',
    };
    return map[this.activeModal || ''] || 'Form';
  }

  openModal(name: string): void { this.editingId = null; this.activeModal = name; }
  closeModal(): void { this.activeModal = null; this.editingId = null; }

  editRecPatient(p: any): void { this.editingId = p.id; this.pForm = { fullName: p.fullName, phone: p.phone, gender: p.gender || 'Male', email: p.email || '' }; this.activeModal = 'regPatient'; }
  saveRecPatient(): void {
    const req$ = this.editingId ? this.http.patch(API_ENDPOINTS.hospitalStaff.receptionistPatient(this.editingId), this.pForm) : this.http.post(API_ENDPOINTS.hospitalStaff.receptionistPatients, this.pForm);
    this.runSave(req$, 'Patient saved.');
  }
  saveAppt(): void { this.runSave(this.http.post(API_ENDPOINTS.healthcare.appointments, this.aForm), 'Appointment booked.'); }
  updateAppt(a: any, status: string): void { this.runSave(this.http.patch(API_ENDPOINTS.hospitalStaff.receptionistAppointment(a.id), { status }), `Status updated to ${status}.`); }
  rescheduleAppt(a: any): void {
    const dt = window.prompt('New appointment date (YYYY-MM-DD):', a.appointmentDate);
    if (!dt) return;
    this.runSave(this.http.patch(API_ENDPOINTS.hospitalStaff.receptionistAppointment(a.id), { appointmentDate: dt, status: 'Rescheduled' }), 'Appointment rescheduled.');
  }
  saveOpdSlip(): void { this.runSave(this.http.post(API_ENDPOINTS.hospitalStaff.receptionistOpd, this.opdForm), 'OPD slip generated.'); }

  saveMedicine(): void { this.runSave(this.http.post(API_ENDPOINTS.healthcare.medicines, this.medForm), 'Medicine added.'); }
  openDispenseMed(m: any): void { this.dispForm = { medicineId: m.id, patientName: '', prescriptionId: '', quantity: 1, partial: false }; this.activeModal = 'dispense'; }
  openDispenseFromRx(rx: any): void { this.dispForm = { medicineId: this.overview?.medicines?.[0]?.id || '', patientName: rx.patientName, prescriptionId: rx.id, quantity: 1, partial: false }; this.activeModal = 'dispense'; }
  saveDispense(): void { this.runSave(this.http.post(API_ENDPOINTS.hospitalStaff.pharmacistDispense, this.dispForm), 'Medicine dispensed.'); }
  savePharmMeta(): void { this.runSave(this.http.post(API_ENDPOINTS.hospitalStaff.pharmacistMeta('supplier'), this.metaForm), 'Saved.'); }

  updateLab(l: any, status: string): void { this.runSave(this.http.patch(API_ENDPOINTS.hospitalStaff.labOrder(l.id), { status }), `Test marked ${status}.`); }
  rejectLab(l: any): void {
    const reason = window.prompt('Rejection reason:');
    if (!reason) return;
    this.runSave(this.http.patch(API_ENDPOINTS.hospitalStaff.labOrder(l.id), { status: 'Rejected', remarks: reason }), 'Request rejected.');
  }
  openLabResult(l: any): void { this.selectedLabId = l.id; this.labResForm = { resultSummary: l.resultSummary || '', remarks: '' }; this.activeModal = 'labResult'; }
  saveLabResult(): void { this.runSave(this.http.patch(API_ENDPOINTS.hospitalStaff.labOrder(this.selectedLabId), { status: 'COMPLETED', ...this.labResForm }), 'Lab result submitted.'); }
  saveSample(): void { this.runSave(this.http.post(API_ENDPOINTS.hospitalStaff.labStore('sample'), this.sampleForm), 'Sample recorded.'); }
  rejectSample(s: any): void {
    const reason = window.prompt('Sample rejection reason:');
    if (!reason) return;
    this.runSave(this.http.post(API_ENDPOINTS.hospitalStaff.labStore('sampleReject'), { id: s.id, reason }), 'Sample rejected.');
  }

  saveBill(): void { this.runSave(this.http.post(API_ENDPOINTS.healthcare.bills, { patientId: this.billForm.patientId, billCategory: this.billForm.billCategory, items: [{ description: `${this.billForm.billCategory} Charges`, quantity: 1, unitPrice: Number(this.billForm.amount || 0) }] }), 'Invoice generated.'); }
  payBill(b: any): void { this.runSave(this.http.patch(API_ENDPOINTS.healthcare.billPay(b.id), { amount: Number(b.totalAmount || 0) - Number(b.paidAmount || 0), paymentMethod: 'CASH' }), 'Payment recorded.'); }
  saveExpense(): void { this.runSave(this.http.post(API_ENDPOINTS.hospitalStaff.accountantExpenses, this.expForm), 'Expense recorded.'); }
  saveProfile(): void { this.runSave(this.http.patch(API_ENDPOINTS.hospitalStaff.profile, this.profileForm), 'Profile updated.'); }
  printSlip(): void { window.print(); }

  private runSave(obs: any, msg: string): void {
    if (this.saving) return;
    this.saving = true;
    obs.pipe(finalize(() => { this.saving = false; this.cdr.markForCheck(); })).subscribe({
      next: () => { this.closeModal(); this.toast.success(msg); this.loadAll(); },
      error: (err: any) => this.toast.error(err?.error?.message || 'Action failed.'),
    });
  }
}
