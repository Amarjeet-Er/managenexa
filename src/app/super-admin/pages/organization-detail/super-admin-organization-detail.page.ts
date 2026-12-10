import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { RoleDashboardShellComponent } from '../../../auth/components/role-dashboard-shell/role-dashboard-shell.component';
import { OrganizationRecord } from '../../../auth/models/auth.model';
import { AuthService } from '../../../auth/services/auth.service';
import { OrgUserItem, PlatformDataService } from '../../../auth/services/platform-data.service';
import { API_BASE_URL } from '../../../core/api-endpoints';
import { SUPER_ADMIN_SIDEBAR_LINKS } from '../../super-admin.routes';

@Component({
  selector: 'app-super-admin-organization-detail-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, RoleDashboardShellComponent],
  template: `
    @if (authService.currentUser()) {
      <app-role-dashboard-shell [sidebarLinks]="sidebarLinks" [hideDefaultOrgPanels]="true">
        <div class="mn-sa-workspace">
          <div>
            <a routerLink="/super-admin/organizations" class="mn-sa-btn-view">&larr; Back to Organizations</a>
          </div>

          @if (organization(); as org) {
            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div>
                  <span class="mn-sa-cat-badge">{{ org.id }}</span>
                  <h3>{{ org.name }}</h3>
                  <p>
                    {{ org.organizationType | titlecase }}
                    @if (org.institutionType) {
                      &bull; {{ org.institutionType | titlecase }}
                    }
                  </p>
                </div>

                <div class="mn-sa-action-row">
                  <span class="mn-sa-status" [class]="'is-' + org.status.toLowerCase()">{{ org.status }}</span>
                  @if (org.status !== 'Approved') {
                    <button type="button" class="mn-sa-btn-approve" (click)="approve(org.id)">
                      Approve
                    </button>
                  }
                  @if (org.status === 'Pending') {
                    <button type="button" class="mn-sa-btn-suspend" (click)="showRejectBox = !showRejectBox">
                      Reject
                    </button>
                  }
                  @if (org.status === 'Approved') {
                    <button type="button" class="mn-sa-btn-suspend" (click)="suspend(org.id)">
                      Suspend
                    </button>
                  }
                  @if (org.status === 'Suspended') {
                    <button type="button" class="mn-sa-btn-approve" (click)="activate(org.id)">
                      Activate
                    </button>
                  }
                </div>
              </div>

              @if (showRejectBox && org.status === 'Pending') {
                <div class="mn-sa-reject-inline">
                  <input
                    type="text"
                    class="mn-sa-input"
                    [(ngModel)]="rejectReason"
                    placeholder="Enter rejection reason..."
                  />
                  <button
                    type="button"
                    class="mn-sa-btn-suspend"
                    (click)="reject(org.id)"
                  >
                    Confirm Reject
                  </button>
                </div>
              }

              @if (org.rejectionReason) {
                <div class="mn-sa-toast is-danger">
                  <strong>Rejection Reason:</strong> {{ org.rejectionReason }}
                </div>
              }

              <div class="mn-sa-detail-grid">
                <div><span>Owner Name</span><strong>{{ org.ownerName }}</strong></div>
                <div><span>Owner Email</span><strong>{{ org.ownerEmail }}</strong></div>
                <div><span>Owner Mobile</span><strong>{{ org.ownerMobile || 'N/A' }}</strong></div>
                <div><span>Registration Date</span><strong>{{ org.registrationDate }}</strong></div>
                <div><span>Location</span><strong>{{ org.city }}, {{ org.state }}, {{ org.country }}</strong></div>
                <div><span>Address</span><strong>{{ org.address }}</strong></div>
                <div><span>Branches</span><strong>{{ org.branches.join(', ') || 'None' }}</strong></div>
                <div><span>Departments</span><strong>{{ org.departments.join(', ') || 'None' }}</strong></div>
              </div>
            </div>

            <!-- A-to-Z KPI Summary -->
            <div class="mn-sa-kpi-grid">
              <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="activeTab.set('users')">
                <span>Users &amp; Staff</span>
                <strong>{{ orgUsers().length }}</strong>
                <small class="is-blue">All registered accounts</small>
              </div>
              <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="activeTab.set('structure')">
                <span>Branches &amp; Departments</span>
                <strong>{{ org.branches.length }} / {{ org.departments.length }}</strong>
                <small class="is-blue">Org structure</small>
              </div>
              @if (rawDetail()?.hospitalSummary; as hs) {
                <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="activeTab.set('patients')">
                  <span>Patients &amp; MRN</span>
                  <strong>{{ hs.patientsCount }}</strong>
                  <small class="is-blue">Hospital directory</small>
                </div>
                <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="activeTab.set('appointments')">
                  <span>Appointments</span>
                  <strong>{{ hs.appointmentsCount }}</strong>
                  <small class="is-green">OPD &amp; online tokens</small>
                </div>
                <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="activeTab.set('bills')">
                  <span>Revenue Collected</span>
                  <strong>₹{{ hs.billsCollected | number:'1.0-2' }}</strong>
                  <small class="is-green">Cash ₹{{ hs.cashCollections }} &bull; Online ₹{{ hs.onlineCollections }}</small>
                </div>
                <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="activeTab.set('bills')">
                  <span>Pending Dues</span>
                  <strong>₹{{ hs.pendingAmount | number:'1.0-2' }}</strong>
                  <small class="is-orange">Outstanding bills</small>
                </div>
                <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="activeTab.set('ipd')">
                  <span>Admissions / Beds</span>
                  <strong>{{ hs.admissionsCount }} / {{ hs.bedsCount }}</strong>
                  <small class="is-blue">IPD &amp; wards</small>
                </div>
                <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="activeTab.set('labs')">
                  <span>Lab Orders / Pharmacy</span>
                  <strong>{{ hs.labOrdersCount }} / {{ hs.medicinesCount }}</strong>
                  <small class="is-orange">Diagnostics &amp; stock</small>
                </div>
              }
              @if (rawDetail()?.educationSummary; as es) {
                <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="activeTab.set('edu_units')">
                  <span>Classes / Units</span>
                  <strong>{{ es.unitsCount }}</strong>
                  <small class="is-blue">Academic units</small>
                </div>
                <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="activeTab.set('edu_enrollments')">
                  <span>Enrollments</span>
                  <strong>{{ es.enrollmentsCount }}</strong>
                  <small class="is-green">Students enrolled</small>
                </div>
                <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="activeTab.set('edu_exams')">
                  <span>Exams</span>
                  <strong>{{ es.examsCount }}</strong>
                  <small class="is-blue">Scheduled exams</small>
                </div>
                <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="activeTab.set('edu_fees')">
                  <span>Fees Collected</span>
                  <strong>₹{{ es.paidFeesTotal | number:'1.0-0' }}</strong>
                  <small class="is-green">Pending ₹{{ es.pendingFeesTotal | number:'1.0-0' }}</small>
                </div>
              }
              @if (rawDetail()?.retailSummary; as rs) {
                <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="activeTab.set('ret_products')">
                  <span>Products &amp; SKUs</span>
                  <strong>{{ rs.productsCount }}</strong>
                  <small class="is-blue">Active inventory</small>
                </div>
                <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="activeTab.set('ret_suppliers')">
                  <span>Suppliers</span>
                  <strong>{{ rs.suppliersCount }}</strong>
                  <small class="is-blue">Vendor directory</small>
                </div>
                <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="activeTab.set('ret_customers')">
                  <span>Customers</span>
                  <strong>{{ rs.customersCount }}</strong>
                  <small class="is-blue">Loyalty &amp; credit</small>
                </div>
                <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="activeTab.set('ret_sales')">
                  <span>POS Sales &amp; Revenue</span>
                  <strong>₹{{ rs.totalRevenue | number:'1.0-0' }}</strong>
                  <small class="is-green">{{ rs.salesCount }} invoices &bull; Net ₹{{ rs.netProfit | number:'1.0-0' }}</small>
                </div>
              }
              @if (rawDetail()?.operationsSummary; as os) {
                <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="activeTab.set('ops_shifts')">
                  <span>Shifts &amp; Schedules</span>
                  <strong>{{ os.shiftsCount }}</strong>
                  <small class="is-blue">Active schedules</small>
                </div>
                <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="activeTab.set('ops_production')">
                  <span>Production Batches</span>
                  <strong>{{ os.productionCount }}</strong>
                  <small class="is-blue">Plant batches</small>
                </div>
                <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="activeTab.set('ops_tasks')">
                  <span>Tasks &amp; Safety</span>
                  <strong>{{ os.tasksCount }}</strong>
                  <small class="is-orange">{{ os.openTasksCount }} pending</small>
                </div>
                <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="activeTab.set('ops_expenses')">
                  <span>Operational Expenses</span>
                  <strong>₹{{ os.expensesTotal | number:'1.0-0' }}</strong>
                  <small class="is-green">{{ os.inventoryCount }} stock items &bull; {{ os.noticesCount }} notices</small>
                </div>
              }
            </div>

            <!-- A-to-Z Full Lists Tabs -->
            <div class="mn-sa-card" style="padding: 10px 14px; display: flex; gap: 8px; flex-wrap: wrap;">
              <button type="button" [class]="activeTab() === 'users' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('users')">Users ({{ orgUsers().length }})</button>
              <button type="button" [class]="activeTab() === 'structure' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('structure')">Branches &amp; Depts</button>
              @if (rawDetail()?.hospitalData) {
                <button type="button" [class]="activeTab() === 'patients' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('patients')">Patients</button>
                <button type="button" [class]="activeTab() === 'appointments' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('appointments')">Appointments</button>
                <button type="button" [class]="activeTab() === 'clinical' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('clinical')">Clinical</button>
                <button type="button" [class]="activeTab() === 'bills' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('bills')">Bills &amp; Payments</button>
                <button type="button" [class]="activeTab() === 'ipd' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ipd')">IPD &amp; Beds</button>
                <button type="button" [class]="activeTab() === 'surgeries' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('surgeries')">Surgeries (OT)</button>
                <button type="button" [class]="activeTab() === 'labs' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('labs')">Labs &amp; Pharmacy</button>
              }
              @if (rawDetail()?.educationData) {
                <button type="button" [class]="activeTab() === 'edu_units' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('edu_units')">Classes</button>
                <button type="button" [class]="activeTab() === 'edu_enrollments' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('edu_enrollments')">Enrollments</button>
                <button type="button" [class]="activeTab() === 'edu_exams' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('edu_exams')">Exams</button>
                <button type="button" [class]="activeTab() === 'edu_fees' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('edu_fees')">Fees</button>
              }
              @if (rawDetail()?.retailData) {
                <button type="button" [class]="activeTab() === 'ret_products' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ret_products')">Products</button>
                <button type="button" [class]="activeTab() === 'ret_suppliers' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ret_suppliers')">Suppliers</button>
                <button type="button" [class]="activeTab() === 'ret_customers' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ret_customers')">Customers</button>
                <button type="button" [class]="activeTab() === 'ret_sales' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ret_sales')">Sales</button>
                <button type="button" [class]="activeTab() === 'ret_expenses' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ret_expenses')">Expenses</button>
              }
              @if (rawDetail()?.operationsData) {
                <button type="button" [class]="activeTab() === 'ops_shifts' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ops_shifts')">Shifts</button>
                <button type="button" [class]="activeTab() === 'ops_production' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ops_production')">Production</button>
                <button type="button" [class]="activeTab() === 'ops_inventory' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ops_inventory')">Inventory</button>
                <button type="button" [class]="activeTab() === 'ops_tasks' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ops_tasks')">Tasks</button>
                <button type="button" [class]="activeTab() === 'ops_expenses' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ops_expenses')">Expenses</button>
                <button type="button" [class]="activeTab() === 'ops_notices' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('ops_notices')">Notices</button>
              }
              <button type="button" [class]="activeTab() === 'audit' ? 'mn-sa-save-btn' : 'mn-sa-btn-view'" (click)="activeTab.set('audit')">Audit Logs ({{ rawDetail()?.auditLogs?.length || 0 }})</button>
            </div>

            @if (activeTab() === 'users') {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Organization Users ({{ orgUsers().length }})</h3><p>Accounts linked to {{ org.name }}.</p></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Name</th><th>Email</th><th>Roles</th><th>Branch</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (u of orgUsers(); track u.userId) {
                        <tr>
                          <td><strong>{{ u.fullName }}</strong></td>
                          <td>{{ u.email }}</td>
                          <td><span class="mn-sa-cat-badge">{{ u.roles.join(', ') }}</span></td>
                          <td>{{ u.branch?.name || 'Main Branch' }}</td>
                          <td><span class="mn-sa-status" [class.is-active]="u.accountStatus === 'ACTIVE'" [class.is-inactive]="u.accountStatus !== 'ACTIVE'">{{ u.accountStatus }}</span></td>
                        </tr>
                      } @empty {
                        <tr><td colspan="5" class="mn-sa-empty">No users found for this organization.</td></tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'structure') {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Branches &amp; Departments</h3><p>Configured branches and departments for {{ org.name }}.</p></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Type</th><th>Name</th><th>Code / Description</th><th>Created</th></tr></thead>
                    <tbody>
                      @for (b of rawDetail()?.branches || []; track b.id) {
                        <tr><td><span class="mn-sa-cat-badge">Branch</span></td><td><strong>{{ b.name }}</strong></td><td>{{ b.code || b.address || '-' }}</td><td>{{ b.createdAt | date:'mediumDate' }}</td></tr>
                      }
                      @for (d of rawDetail()?.departments || []; track d.id) {
                        <tr><td><span class="mn-sa-cat-badge">Department</span></td><td><strong>{{ d.name }}</strong></td><td>{{ d.description || '-' }}</td><td>{{ d.createdAt | date:'mediumDate' }}</td></tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'patients' && rawDetail()?.hospitalData; as hd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Patients ({{ hd.patients.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>MRN</th><th>Name</th><th>Phone</th><th>Gender</th><th>Blood</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (p of hd.patients; track p.id) {
                        <tr><td><code>{{ p.mrn }}</code></td><td><strong>{{ p.fullName }}</strong></td><td>{{ p.phone }}</td><td>{{ p.gender }}</td><td>{{ p.bloodGroup || '-' }}</td><td><span class="mn-sa-status is-active">{{ p.status }}</span></td></tr>
                      } @empty { <tr><td colspan="6" class="mn-sa-empty">No patients registered.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'appointments' && rawDetail()?.hospitalData; as hd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Appointments ({{ hd.appointments.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Token #</th><th>Patient</th><th>Doctor &amp; Dept</th><th>Date &amp; Slot</th><th>Fee</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (a of hd.appointments; track a.id) {
                        <tr><td><strong>#{{ a.tokenNumber }}</strong></td><td>{{ a.patient?.fullName }} ({{ a.patient?.mrn }})</td><td>{{ a.doctorName }} ({{ a.department }})</td><td>{{ a.appointmentDate }} {{ a.timeSlot }}</td><td>₹{{ a.consultationFee }}</td><td><span class="mn-sa-status is-active">{{ a.status }}</span></td></tr>
                      } @empty { <tr><td colspan="6" class="mn-sa-empty">No appointments found.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'bills' && rawDetail()?.hospitalData; as hd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Bills &amp; Payments ({{ hd.bills.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Invoice #</th><th>Patient</th><th>Category</th><th>Method</th><th>Paid / Total</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (b of hd.bills; track b.id) {
                        <tr><td><code>{{ b.invoiceNo }}</code></td><td>{{ b.patient?.fullName }}</td><td>{{ b.billCategory }}</td><td>{{ b.paymentMethod }}</td><td>₹{{ b.paidAmount }} / ₹{{ b.totalAmount }}</td><td><span class="mn-sa-status is-active">{{ b.status }}</span></td></tr>
                      } @empty { <tr><td colspan="6" class="mn-sa-empty">No bills found.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ipd' && rawDetail()?.hospitalData; as hd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>IPD Admissions ({{ hd.admissions.length }}) &amp; Beds ({{ hd.beds.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Admission #</th><th>Patient</th><th>Ward / Bed</th><th>Doctor</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (adm of hd.admissions; track adm.id) {
                        <tr><td><code>{{ adm.admissionNumber }}</code></td><td>{{ adm.patient?.fullName }}</td><td>{{ adm.bed ? (adm.bed.wardName + ' / ' + adm.bed.bedNumber) : '-' }}</td><td>{{ adm.attendingDoctor }}</td><td><span class="mn-sa-status is-active">{{ adm.status }}</span></td></tr>
                      } @empty { <tr><td colspan="5" class="mn-sa-empty">No admissions recorded.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'clinical' && rawDetail()?.hospitalData; as hd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Clinical Records ({{ hd.clinicalRecords.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Encounter</th><th>Patient</th><th>Doctor</th><th>Diagnosis</th><th>Date</th></tr></thead>
                    <tbody>
                      @for (c of hd.clinicalRecords; track c.id) {
                        <tr><td><code>{{ c.encounterType || 'OPD' }}</code></td><td>{{ c.patient?.fullName || '—' }}</td><td>{{ c.doctorName || '—' }}</td><td>{{ c.diagnosis || c.chiefComplaint || '—' }}</td><td>{{ c.createdAt | date:'short' }}</td></tr>
                      } @empty { <tr><td colspan="5" class="mn-sa-empty">No clinical records found.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'surgeries' && rawDetail()?.hospitalData; as hd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Operation Theatre &amp; Surgeries ({{ hd.surgeries.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Procedure</th><th>Patient</th><th>Surgeon</th><th>OT Room</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (s of hd.surgeries; track s.id) {
                        <tr><td><strong>{{ s.procedureName }}</strong></td><td>{{ s.patient?.fullName || '—' }}</td><td>{{ s.surgeonName || '—' }}</td><td>{{ s.otRoom || '—' }}</td><td><span class="mn-sa-status is-active">{{ s.status }}</span></td></tr>
                      } @empty { <tr><td colspan="5" class="mn-sa-empty">No surgeries scheduled.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'labs' && rawDetail()?.hospitalData; as hd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Lab Orders ({{ hd.labOrders.length }}) &amp; Pharmacy ({{ hd.medicines.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Order #</th><th>Test</th><th>Patient</th><th>Category</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (l of hd.labOrders; track l.id) {
                        <tr><td><code>{{ l.orderNumber || l.id.slice(0,8) }}</code></td><td><strong>{{ l.testName }}</strong></td><td>{{ l.patient?.fullName }}</td><td>{{ l.category }}</td><td><span class="mn-sa-status is-active">{{ l.status }}</span></td></tr>
                      } @empty { <tr><td colspan="5" class="mn-sa-empty">No lab orders recorded.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'edu_units' && rawDetail()?.educationData; as ed) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Academic Units ({{ ed.units.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Name</th><th>Type</th><th>Code</th><th>Teacher</th></tr></thead>
                    <tbody>
                      @for (u of ed.units; track u.id) { <tr><td><strong>{{ u.name }}</strong></td><td>{{ u.unitType }}</td><td>{{ u.code || '-' }}</td><td>{{ u.teacher?.fullName || '-' }}</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'edu_enrollments' && rawDetail()?.educationData; as ed) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Student Enrollments ({{ ed.enrollments.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Student</th><th>Email</th><th>Class</th><th>Roll #</th></tr></thead>
                    <tbody>
                      @for (e of ed.enrollments; track e.id) { <tr><td><strong>{{ e.student?.fullName }}</strong></td><td>{{ e.student?.email }}</td><td>{{ e.academicUnit?.name }}</td><td>{{ e.rollNumber || '-' }}</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'edu_exams' && rawDetail()?.educationData; as ed) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Exams ({{ ed.exams.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Title</th><th>Subject</th><th>Class</th><th>Date</th><th>Max Marks</th></tr></thead>
                    <tbody>
                      @for (x of ed.exams; track x.id) { <tr><td><strong>{{ x.title }}</strong></td><td>{{ x.subject }}</td><td>{{ x.academicUnit?.name }}</td><td>{{ x.examDate }}</td><td>{{ x.maxMarks }}</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'edu_fees' && rawDetail()?.educationData; as ed) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Fee Records ({{ ed.fees.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Student</th><th>Title</th><th>Amount</th><th>Due Date</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (f of ed.fees; track f.id) { <tr><td><strong>{{ f.student?.fullName }}</strong></td><td>{{ f.title }}</td><td>₹{{ f.amount }}</td><td>{{ f.dueDate }}</td><td><span class="mn-sa-status is-active">{{ f.status }}</span></td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ret_products' && rawDetail()?.retailData; as rd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Products &amp; Inventory ({{ rd.products.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>SKU</th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th></tr></thead>
                    <tbody>
                      @for (p of rd.products; track p.id) { <tr><td><code>{{ p.sku }}</code></td><td><strong>{{ p.name }}</strong></td><td>{{ p.category || 'General' }}</td><td>₹{{ p.sellingPrice }}</td><td>{{ p.stockQty }}</td></tr> }
                      @empty { <tr><td colspan="5" class="mn-sa-empty">No products found.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ret_suppliers' && rawDetail()?.retailData; as rd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Suppliers ({{ rd.suppliers.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Name</th><th>Phone</th><th>GST</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (s of rd.suppliers; track s.id) { <tr><td><strong>{{ s.name }}</strong></td><td>{{ s.phone || '—' }}</td><td>{{ s.gstNumber || '—' }}</td><td><span class="mn-sa-status is-active">Active</span></td></tr> }
                      @empty { <tr><td colspan="4" class="mn-sa-empty">No suppliers found.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ret_customers' && rawDetail()?.retailData; as rd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Customers ({{ rd.customers.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Loyalty / Credit</th></tr></thead>
                    <tbody>
                      @for (c of rd.customers; track c.id) { <tr><td><strong>{{ c.name || c.fullName }}</strong></td><td>{{ c.phone || '—' }}</td><td>{{ c.email || '—' }}</td><td>{{ c.loyaltyPoints || 0 }} pts &bull; ₹{{ c.creditBalance || 0 }}</td></tr> }
                      @empty { <tr><td colspan="4" class="mn-sa-empty">No customers found.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ret_sales' && rawDetail()?.retailData; as rd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>POS Sales ({{ rd.sales.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Invoice</th><th>Payment</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                      @for (s of rd.sales; track s.id) { <tr><td><code>{{ s.invoiceNumber }}</code></td><td>{{ s.paymentMethod }}</td><td>₹{{ s.totalAmount }}</td><td><span class="mn-sa-status is-active">{{ s.status }}</span></td><td>{{ s.createdAt | date:'short' }}</td></tr> }
                      @empty { <tr><td colspan="5" class="mn-sa-empty">No sales recorded.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ret_expenses' && rawDetail()?.retailData; as rd) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Store Expenses ({{ rd.expenses.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Category</th><th>Amount</th><th>Notes</th><th>Date</th></tr></thead>
                    <tbody>
                      @for (e of rd.expenses; track e.id) { <tr><td><strong>{{ e.category }}</strong></td><td>₹{{ e.amount }}</td><td>{{ e.notes || '—' }}</td><td>{{ e.createdAt | date:'short' }}</td></tr> }
                      @empty { <tr><td colspan="4" class="mn-sa-empty">No expenses recorded.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ops_shifts' && rawDetail()?.operationsData; as od) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Shifts &amp; Schedules ({{ od.shifts.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Code</th><th>Title</th><th>Supervisor / Owner</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                      @for (item of od.shifts; track item.id) { <tr><td><code>{{ item.code || '—' }}</code></td><td><strong>{{ item.title }}</strong></td><td>{{ item.ownerName || '—' }}</td><td><span class="mn-sa-status is-active">{{ item.status }}</span></td><td>{{ item.dueDate || (item.createdAt | date:'shortDate') }}</td></tr> }
                      @empty { <tr><td colspan="5" class="mn-sa-empty">No shifts or schedules recorded.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ops_production' && rawDetail()?.operationsData; as od) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Production Batches ({{ od.production.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Batch Code</th><th>Title</th><th>Qty</th><th>Supervisor</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (item of od.production; track item.id) { <tr><td><code>{{ item.code || '—' }}</code></td><td><strong>{{ item.title }}</strong></td><td>{{ item.quantity ?? 0 }} {{ item.unit || 'units' }}</td><td>{{ item.ownerName || '—' }}</td><td><span class="mn-sa-status is-active">{{ item.status }}</span></td></tr> }
                      @empty { <tr><td colspan="5" class="mn-sa-empty">No production batches recorded.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ops_inventory' && rawDetail()?.operationsData; as od) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Inventory &amp; Resources ({{ od.inventory.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>SKU / Code</th><th>Item</th><th>Quantity</th><th>Category</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (item of od.inventory; track item.id) { <tr><td><code>{{ item.code || '—' }}</code></td><td><strong>{{ item.title }}</strong></td><td>{{ item.quantity ?? 0 }} {{ item.unit || 'units' }}</td><td>{{ item.category || '—' }}</td><td><span class="mn-sa-status is-active">{{ item.status }}</span></td></tr> }
                      @empty { <tr><td colspan="5" class="mn-sa-empty">No inventory items recorded.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ops_tasks' && rawDetail()?.operationsData; as od) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Tasks &amp; Safety ({{ od.tasks.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Code</th><th>Task</th><th>Assignee</th><th>Due Date</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (item of od.tasks; track item.id) { <tr><td><code>{{ item.code || '—' }}</code></td><td><strong>{{ item.title }}</strong></td><td>{{ item.ownerName || '—' }}</td><td>{{ item.dueDate || '—' }}</td><td><span class="mn-sa-status is-active">{{ item.status }}</span></td></tr> }
                      @empty { <tr><td colspan="5" class="mn-sa-empty">No tasks recorded.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ops_expenses' && rawDetail()?.operationsData; as od) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Operational Expenses ({{ od.expenses.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Voucher</th><th>Description</th><th>Category</th><th>Amount</th><th>Status</th></tr></thead>
                    <tbody>
                      @for (item of od.expenses; track item.id) { <tr><td><code>{{ item.code || '—' }}</code></td><td><strong>{{ item.title }}</strong></td><td>{{ item.category || '—' }}</td><td>₹{{ item.amount ?? 0 }}</td><td><span class="mn-sa-status is-active">{{ item.status }}</span></td></tr> }
                      @empty { <tr><td colspan="5" class="mn-sa-empty">No expenses recorded.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'ops_notices' && rawDetail()?.operationsData; as od) {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Notices &amp; Circulars ({{ od.notices.length }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Ref</th><th>Title</th><th>Audience / Dept</th><th>Notes</th><th>Date</th></tr></thead>
                    <tbody>
                      @for (item of od.notices; track item.id) { <tr><td><code>{{ item.code || '—' }}</code></td><td><strong>{{ item.title }}</strong></td><td>{{ item.category || 'All' }}</td><td>{{ item.notes || '—' }}</td><td>{{ item.createdAt | date:'shortDate' }}</td></tr> }
                      @empty { <tr><td colspan="5" class="mn-sa-empty">No notices published.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }

            @if (activeTab() === 'audit') {
              <div class="mn-sa-card">
                <div class="mn-sa-card-head"><div><h3>Audit Logs ({{ rawDetail()?.auditLogs?.length || 0 }})</h3></div></div>
                <div class="mn-sa-table-wrap">
                  <table class="mn-sa-table">
                    <thead><tr><th>Action</th><th>Resource</th><th>Actor</th><th>Time</th></tr></thead>
                    <tbody>
                      @for (log of rawDetail()?.auditLogs || []; track log.id) {
                        <tr><td><code>{{ log.action }}</code></td><td>{{ log.resource }}</td><td>{{ log.actor?.fullName || 'System' }}</td><td>{{ log.createdAt | date:'medium' }}</td></tr>
                      } @empty { <tr><td colspan="4" class="mn-sa-empty">No audit logs found.</td></tr> }
                    </tbody>
                  </table>
                </div>
              </div>
            }
          } @else {
            <div class="mn-sa-card">
              <p class="mn-sa-empty">{{ isLoading() ? 'Loading organization details...' : 'Organization not found.' }}</p>
            </div>
          }
        </div>
      </app-role-dashboard-shell>
    }
  `,
})
export class SuperAdminOrganizationDetailPage implements OnInit {
  readonly sidebarLinks = SUPER_ADMIN_SIDEBAR_LINKS;
  readonly organization = signal<OrganizationRecord | null>(null);
  readonly orgUsers = signal<OrgUserItem[]>([]);
  readonly rawDetail = signal<any>(null);
  readonly activeTab = signal<string>('users');
  readonly isLoading = signal(true);

  orgId = '';
  showRejectBox = false;
  rejectReason = '';

  constructor(
    readonly authService: AuthService,
    readonly platformData: PlatformDataService,
    private readonly http: HttpClient,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.orgId = params['id'] ?? '';
      if (this.orgId) {
        void this.loadDetail();
      }
    });
  }

  private async loadDetail(): Promise<void> {
    this.isLoading.set(true);
    try {
      const [detail, raw] = await Promise.all([
        this.platformData.loadOrganizationDetailApi(this.orgId),
        firstValueFrom(this.http.get<any>(`${API_BASE_URL}/super-admin/organizations/${this.orgId}`)),
      ]);
      this.organization.set(detail.organization);
      this.orgUsers.set(detail.users);
      this.rawDetail.set(raw);
    } finally {
      this.isLoading.set(false);
    }
  }

  approve(id: string): void {
    this.platformData.approveOrganization(id);
    setTimeout(() => void this.loadDetail(), 350);
  }

  reject(id: string): void {
    this.platformData.rejectOrganization(id, this.rejectReason);
    this.showRejectBox = false;
    setTimeout(() => void this.loadDetail(), 350);
  }

  suspend(id: string): void {
    this.platformData.suspendOrganization(id);
    setTimeout(() => void this.loadDetail(), 350);
  }

  activate(id: string): void {
    this.platformData.activateOrganization(id);
    setTimeout(() => void this.loadDetail(), 350);
  }
}
