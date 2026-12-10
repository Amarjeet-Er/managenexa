import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../auth/services/auth.service';
import { API_ENDPOINTS } from '../core/api-endpoints';
import { ToastService } from '../shared/services/toast.service';

@Component({
  selector: 'app-accountant-payroll',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mn-pr-wrap">
      @if (loading) {
        <div class="mn-pr-loading-bar" aria-label="Loading payroll data">
          <div class="mn-pr-loading-fill"></div>
        </div>
      }

      <!-- 1. OVERVIEW PAYROLL KPIs -->
      @if (activeTab === 'overview') {
        <div class="mn-pr-section-head">
          <div>
            <h3>Employee Payroll &amp; Salary Overview ({{ selectedMonth }})</h3>
            <p>{{ data?.hospitalContext?.organizationName }} &bull; Multi-Hospital Payroll Management</p>
          </div>
          <div class="mn-pr-controls">
            <input type="month" class="mn-pr-input" [(ngModel)]="selectedMonth" (change)="loadPayroll()" />
            <button type="button" class="mn-pr-btn-primary" (click)="goTab('generate-salary')">+ Generate Salary</button>
          </div>
        </div>

        <div class="mn-pr-kpi-grid">
          <div class="mn-pr-kpi is-blue" (click)="goTab('payroll-employees')"><span>Total Employees</span><strong>{{ data?.summary?.totalEmployees ?? 0 }}</strong></div>
          <div class="mn-pr-kpi is-indigo" (click)="goTab('salary-management')"><span>Total Monthly Salary</span><strong>₹{{ data?.summary?.totalMonthlySalary ?? 0 | number:'1.0-0' }}</strong></div>
          <div class="mn-pr-kpi is-amber" (click)="goTab('salary-payments')"><span>Pending Salary Payments</span><strong>₹{{ data?.summary?.pendingSalaryPayments ?? 0 | number:'1.0-0' }}</strong></div>
          <div class="mn-pr-kpi is-green" (click)="goTab('salary-payments')"><span>Paid Salaries</span><strong>₹{{ data?.summary?.paidSalaries ?? 0 | number:'1.0-0' }}</strong></div>
          <div class="mn-pr-kpi is-amber" (click)="goTab('payroll-approvals')"><span>Pending Payroll Approvals</span><strong>{{ data?.summary?.pendingPayrollApprovals ?? 0 }}</strong></div>
          <div class="mn-pr-kpi is-red" (click)="goTab('attendance-deductions')"><span>Total Salary Deductions</span><strong>₹{{ data?.summary?.totalSalaryDeductions ?? 0 | number:'1.0-0' }}</strong></div>
          <div class="mn-pr-kpi is-teal" (click)="goTab('bonuses')"><span>Total Bonuses</span><strong>₹{{ data?.summary?.totalBonuses ?? 0 | number:'1.0-0' }}</strong></div>
          <div class="mn-pr-kpi is-blue" (click)="goTab('payroll-history')"><span>Current Month Payroll</span><strong>{{ data?.summary?.currentMonthPayrollCount ?? 0 }} Runs</strong></div>
        </div>
      }

      <!-- 2. EMPLOYEE PAYROLL -->
      @if (activeTab === 'payroll-employees') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Hospital Employee Payroll ({{ filteredEmployees().length }})</h3>
              <p>Doctors, Nurses, Receptionists, Pharmacists, Lab Technicians &amp; Staff in {{ data?.hospitalContext?.organizationName }} &bull; Month: {{ selectedMonth }}</p>
            </div>
            <div class="mn-pr-controls">
              <input type="month" class="mn-pr-input" [(ngModel)]="selectedMonth" (change)="loadPayroll()" />
              <input class="mn-pr-input" [(ngModel)]="searchTerm" placeholder="Search name or EMP ID..." />
              <select class="mn-pr-input" [(ngModel)]="roleFilter">
                <option value="">All Roles</option>
                @for (r of uniqueRoles(); track r) { <option [value]="r">{{ r }}</option> }
              </select>
              <select class="mn-pr-input" [(ngModel)]="deptFilter">
                <option value="">All Departments</option>
                @for (d of uniqueDepartments(); track d) { <option [value]="d">{{ d }}</option> }
              </select>
              <button type="button" class="mn-pr-btn-primary" (click)="openStructureModal()">+ Salary Structure</button>
            </div>
          </div>

          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead>
                <tr>
                  <th>Emp ID</th><th>Employee</th><th>Role / Dept</th><th>Hospital</th>
                  <th>Joining Date</th><th>Monthly / Annual</th><th>{{ selectedMonth }} Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (e of filteredEmployees(); track e.employeeId) {
                  <tr>
                    <td><code>{{ e.employeeCode }}</code></td>
                    <td><strong>{{ e.fullName }}</strong><div class="mn-pr-sub">{{ e.designation }} &bull; {{ e.employmentType }}</div></td>
                    <td>{{ e.roleName }}<div class="mn-pr-sub">{{ e.department }}</div></td>
                    <td>{{ e.hospitalName }}<div class="mn-pr-sub">{{ e.branchName }}</div></td>
                    <td>{{ e.joiningDate }}</td>
                    <td><strong>₹{{ e.monthlySalary | number:'1.0-0' }}/mo</strong><div class="mn-pr-sub">₹{{ e.annualSalary | number:'1.0-0' }}/yr</div></td>
                    <td>
                      @if (e.currentMonthPayroll; as mp) {
                        <span [class]="badgeClass(mp.status)">
                          {{ mp.status === 'Paid' ? 'Paid ✓' : (mp.status === 'Approved' ? 'Approved • Ready to Pay' : mp.status) }}
                        </span>
                        <div class="mn-pr-sub">{{ mp.payrollNo }} &bull; ₹{{ mp.netSalary | number:'1.0-0' }}</div>
                      } @else {
                        <span class="mn-pr-status is-warn">Not Generated</span>
                      }
                    </td>
                    <td class="mn-pr-actions-cell">
                      <button type="button" class="mn-pr-btn-sm" (click)="openStructureModal(e)">Structure</button>
                      @if (!e.currentMonthPayroll) {
                        <button type="button" class="mn-pr-btn-teal" (click)="startGenerateFor(e)">Generate Salary</button>
                      } @else if (e.currentMonthPayroll.status === 'Draft' || e.currentMonthPayroll.status === 'Rejected') {
                        <button type="button" class="mn-pr-btn-sm" (click)="openEditById(e.currentMonthPayroll.id)">Edit / Submit</button>
                      } @else if (e.currentMonthPayroll.status === 'Approved' || e.currentMonthPayroll.status === 'Payment Pending') {
                        <button type="button" class="mn-pr-btn-primary" (click)="openPaymentById(e.currentMonthPayroll.id)">Pay Salary</button>
                      } @else if (e.currentMonthPayroll.status === 'Paid') {
                        <button type="button" class="mn-pr-btn-teal" (click)="openSlipById(e.currentMonthPayroll.id)">View Slip</button>
                      }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="8" class="mn-pr-empty">No employees found for this hospital.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 2B. SALARY MANAGEMENT (MONTHLY PROCESSING & PAYMENT TRACKER) -->
      @if (activeTab === 'salary-management') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Salary Management ({{ selectedMonth }}) — {{ monthPayrolls().length }} Payroll(s)</h3>
              <p>Track current month salary runs, approvals, and payments. Default month: {{ selectedMonth }}</p>
            </div>
            <div class="mn-pr-controls">
              <input type="month" class="mn-pr-input" [(ngModel)]="selectedMonth" (change)="loadPayroll()" />
              <input class="mn-pr-input" [(ngModel)]="searchTerm" placeholder="Search employee, payroll #..." />
              <button type="button" class="mn-pr-btn-primary" (click)="goTab('generate-salary')">+ Generate Salary</button>
            </div>
          </div>
          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead><tr><th>Payroll #</th><th>Employee</th><th>Basic + Allow.</th><th>Deductions</th><th>Bonus</th><th>Net Salary</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                @for (p of filterRows(monthPayrolls()); track p.id) {
                  <tr>
                    <td><code>{{ p.payrollNo }}</code></td>
                    <td><strong>{{ p.employeeName }}</strong><div class="mn-pr-sub">{{ p.employeeCode }} &bull; {{ p.roleName }}</div></td>
                    <td>₹{{ (p.basicSalary + p.allowancesTotal) | number:'1.0-0' }}</td>
                    <td>₹{{ p.deductionsTotal | number:'1.0-0' }}</td>
                    <td>₹{{ (p.bonusTotal + p.overtimePay) | number:'1.0-0' }}</td>
                    <td><strong>₹{{ p.netSalary | number:'1.0-0' }}</strong></td>
                    <td><span [class]="badgeClass(p.status)">{{ p.status === 'Paid' ? 'Paid ✓' : p.status }}</span></td>
                    <td class="mn-pr-actions-cell">
                      @if (p.status === 'Draft' || p.status === 'Rejected') {
                        <button type="button" class="mn-pr-btn-sm" (click)="editPayrollDraft(p)">Edit</button>
                        <button type="button" class="mn-pr-btn-teal" (click)="submitPayroll(p)">Submit</button>
                      } @else if (p.status === 'Approved' || p.status === 'Payment Pending') {
                        <button type="button" class="mn-pr-btn-primary" (click)="openPaymentModal(p)">Record Payment</button>
                      } @else if (p.status === 'Paid') {
                        <button type="button" class="mn-pr-btn-teal" (click)="viewSlip(p)">View Slip</button>
                      }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="8" class="mn-pr-empty">No salary runs for {{ selectedMonth }} yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 3. SALARY STRUCTURE -->
      @if (activeTab === 'salary-structure') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Salary Structures ({{ (data?.structures || []).length }})</h3>
              <p>Configure Basic, HRA, DA, Travel, Medical, PF, Professional Tax &amp; Net Salary</p>
            </div>
            <div class="mn-pr-controls">
              <input class="mn-pr-input" [(ngModel)]="searchTerm" placeholder="Search employee or designation..." />
              <button type="button" class="mn-pr-btn-primary" (click)="openStructureModal()">+ New Salary Structure</button>
            </div>
          </div>

          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead>
                <tr>
                  <th>Employee / Designation</th><th>Type</th><th>Basic</th><th>Allowances</th>
                  <th>PF + PT + Ded.</th><th>Gross</th><th>Net Salary</th><th>Status</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                @for (s of filterRows(data?.structures || []); track s.id) {
                  <tr>
                    <td><strong>{{ s.employeeName || s.designation }}</strong><div class="mn-pr-sub">{{ s.designation }} &bull; {{ s.department }}</div></td>
                    <td>{{ s.employmentType }}</td>
                    <td>₹{{ s.basicSalary | number:'1.0-0' }}</td>
                    <td>₹{{ s.allowancesTotal | number:'1.0-0' }}</td>
                    <td>₹{{ s.deductionsTotal | number:'1.0-0' }}</td>
                    <td>₹{{ s.grossSalary | number:'1.0-0' }}</td>
                    <td><strong>₹{{ s.netSalary | number:'1.0-0' }}</strong></td>
                    <td><span [class]="badgeClass(s.status)">{{ s.status }}</span></td>
                    <td>
                      @if (s.status === 'Draft') {
                        <button type="button" class="mn-pr-btn-sm" (click)="editStructure(s)">Edit Draft</button>
                      } @else {
                        <span class="mn-pr-sub">Locked (Active)</span>
                      }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="9" class="mn-pr-empty">No salary structures configured yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 4. GENERATE SALARY -->
      @if (activeTab === 'generate-salary') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Generate &amp; Calculate Employee Salary</h3>
              <p>Hospital: {{ data?.hospitalContext?.organizationName }} &bull; Working Days Rule: {{ data?.rules?.workingDaysPerMonth ?? 26 }} days/mo</p>
            </div>
          </div>

          <form class="mn-pr-form" (ngSubmit)="submitGenerateSalary(false)">
            <div class="mn-pr-field">
              <label>Select Employee *</label>
              <select class="mn-pr-input" [(ngModel)]="genForm.employeeId" name="genEmp" (change)="onGenEmployeeChange()" required>
                <option value="">-- Choose Employee --</option>
                @for (e of data?.employees || []; track e.employeeId) {
                  <option [value]="e.employeeId">{{ e.fullName }} ({{ e.employeeCode }} - {{ e.roleName }})</option>
                }
              </select>
            </div>
            <div class="mn-pr-field">
              <label>Salary Month *</label>
              <input type="month" class="mn-pr-input" [(ngModel)]="genForm.month" name="genMonth" (change)="onGenEmployeeChange()" required />
            </div>
            <div class="mn-pr-field">
              <label>Basic Salary (₹)</label>
              <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.basicSalary" name="genBasic" />
            </div>
            <div class="mn-pr-field">
              <label>HRA (₹)</label>
              <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.hra" name="genHra" />
            </div>
            <div class="mn-pr-field">
              <label>DA (₹)</label>
              <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.da" name="genDa" />
            </div>
            <div class="mn-pr-field">
              <label>Travel + Medical + Other Allowances (₹)</label>
              <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.otherAllowances" name="genAllow" />
            </div>
            <div class="mn-pr-field">
              <label>Present / Absent / Unpaid Leave Days</label>
              <div style="display:flex;gap:6px;">
                <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.presentDays" name="genPres" title="Present Days" placeholder="Pres" />
                <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.absentDays" name="genAbs" title="Absent Days" placeholder="Abs" />
                <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.unpaidLeaves" name="genUnp" title="Unpaid Leaves" placeholder="Unpaid" />
              </div>
            </div>
            <div class="mn-pr-field">
              <label>Overtime Hours (₹{{ data?.rules?.overtimeHourlyRate ?? 250 }}/hr)</label>
              <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.overtimeHours" name="genOt" />
            </div>
            <div class="mn-pr-field">
              <label>Bonuses &amp; Incentives (₹)</label>
              <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.bonusTotal" name="genBonus" />
            </div>
            <div class="mn-pr-field">
              <label>PF + Professional Tax (₹)</label>
              <div style="display:flex;gap:6px;">
                <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.pf" name="genPf" placeholder="PF" />
                <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.professionalTax" name="genPt" placeholder="PT" />
              </div>
            </div>
            <div class="mn-pr-field">
              <label>Other Authorized Deductions (₹)</label>
              <input type="number" min="0" class="mn-pr-input" [(ngModel)]="genForm.otherDeductions" name="genOtherDed" />
            </div>

            <div class="mn-pr-calc-box">
              <div><span>Gross Salary</span><strong>₹{{ previewGross() | number:'1.0-0' }}</strong></div>
              <div><span>Attendance Deduction</span><strong>-₹{{ previewAttendanceDed() | number:'1.0-0' }}</strong></div>
              <div><span>Total Deductions</span><strong>-₹{{ previewTotalDed() | number:'1.0-0' }}</strong></div>
              <div class="is-net"><span>Net Payable Salary</span><strong>₹{{ previewNet() | number:'1.0-0' }}</strong></div>
            </div>

            <div class="mn-pr-form-actions">
              @if (!genForm.id && existingMonthPayroll(); as dup) {
                <div class="mn-pr-dup-warn">
                  Payroll <code>{{ dup.payrollNo }}</code> ({{ dup.status }}) already exists for {{ genForm.month }}. Only one payroll request per month is allowed.
                </div>
              }
              <button type="submit" class="mn-pr-btn-sm" [disabled]="saving || (!genForm.id && !!existingMonthPayroll())">Save as Draft</button>
              <button type="button" class="mn-pr-btn-primary" [disabled]="saving || (!genForm.id && !!existingMonthPayroll())" (click)="submitGenerateSalary(true)">Submit for Admin Approval</button>
            </div>
          </form>
        </div>
      }

      <!-- 5. ATTENDANCE & DEDUCTIONS -->
      @if (activeTab === 'attendance-deductions') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Attendance Summary ({{ selectedMonth }}) — Read-Only</h3>
              <p>Original attendance records cannot be modified by Accountant. Apply authorized deductions separately.</p>
            </div>
            <div class="mn-pr-controls">
              <input type="month" class="mn-pr-input" [(ngModel)]="selectedMonth" (change)="loadPayroll()" />
              <button type="button" class="mn-pr-btn-primary" (click)="openModal('addDeduction')">+ Add Deduction</button>
            </div>
          </div>

          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead><tr><th>Emp ID</th><th>Employee</th><th>Role / Dept</th><th>Present</th><th>Absent</th><th>Approved Leave</th><th>Unpaid Leave</th></tr></thead>
              <tbody>
                @for (a of filterRows(data?.attendanceSummary || []); track a.employeeId) {
                  <tr>
                    <td><code>{{ a.employeeCode }}</code></td>
                    <td><strong>{{ a.fullName }}</strong></td>
                    <td>{{ a.roleName }} &bull; {{ a.department }}</td>
                    <td>{{ a.presentDays }}</td>
                    <td>{{ a.absentDays }}</td>
                    <td>{{ a.approvedLeaves }}</td>
                    <td>{{ a.unpaidLeaves }}</td>
                  </tr>
                } @empty { <tr><td colspan="7" class="mn-pr-empty">No attendance records found.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>

        <div class="mn-pr-card">
          <div class="mn-pr-head"><div><h3>Authorized Deduction History ({{ (data?.deductions || []).length }})</h3></div></div>
          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead><tr><th>Employee</th><th>Month</th><th>Type</th><th>Amount</th><th>Reason</th><th>Recorded By</th></tr></thead>
              <tbody>
                @for (d of data?.deductions || []; track d.id) {
                  <tr>
                    <td><strong>{{ d.employeeName }}</strong></td><td>{{ d.month }}</td><td>{{ d.type }}</td>
                    <td><strong>₹{{ d.amount | number:'1.0-0' }}</strong></td><td>{{ d.reason }}</td><td>{{ d.recordedBy }}</td>
                  </tr>
                } @empty { <tr><td colspan="6" class="mn-pr-empty">No deductions recorded.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 6. BONUS & INCENTIVES -->
      @if (activeTab === 'bonuses') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Bonus, Incentives &amp; Overtime ({{ (data?.bonuses || []).length }})</h3>
              <p>Create draft bonuses, edit drafts, and submit for Hospital Admin approval.</p>
            </div>
            <button type="button" class="mn-pr-btn-primary" (click)="openBonusModal()">+ Add Bonus / Incentive</button>
          </div>
          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead><tr><th>Employee</th><th>Month</th><th>Category</th><th>Amount</th><th>Description</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                @for (b of filterRows(data?.bonuses || []); track b.id) {
                  <tr>
                    <td><strong>{{ b.employeeName }}</strong></td><td>{{ b.month }}</td><td>{{ b.category }}</td>
                    <td><strong>₹{{ b.amount | number:'1.0-0' }}</strong></td><td>{{ b.description || '—' }}</td>
                    <td><span [class]="badgeClass(b.status)">{{ b.status }}</span></td>
                    <td class="mn-pr-actions-cell">
                      @if (b.status === 'Draft' || b.status === 'Rejected') {
                        <button type="button" class="mn-pr-btn-sm" (click)="openBonusModal(b)">Edit</button>
                        <button type="button" class="mn-pr-btn-teal" (click)="submitBonus(b)">Submit</button>
                      }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="7" class="mn-pr-empty">No bonus entries found.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 7. PAYROLL APPROVALS -->
      @if (activeTab === 'payroll-approvals') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Payroll Approval Queue ({{ (data?.payrolls || []).length }})</h3>
              <p>Accountant submits payroll; Hospital Admin approves or rejects. Rejected payrolls can be corrected and resubmitted.</p>
            </div>
            <input class="mn-pr-input" [(ngModel)]="searchTerm" placeholder="Search payroll #, employee..." />
          </div>
          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead><tr><th>Payroll #</th><th>Employee</th><th>Month</th><th>Gross</th><th>Deductions</th><th>Net Salary</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                @for (p of filterRows(data?.payrolls || []); track p.id) {
                  <tr>
                    <td><code>{{ p.payrollNo }}</code></td>
                    <td><strong>{{ p.employeeName }}</strong><div class="mn-pr-sub">{{ p.roleName }} &bull; {{ p.department }}</div></td>
                    <td>{{ p.month }}</td>
                    <td>₹{{ p.grossSalary | number:'1.0-0' }}</td>
                    <td>₹{{ p.deductionsTotal | number:'1.0-0' }}</td>
                    <td><strong>₹{{ p.netSalary | number:'1.0-0' }}</strong></td>
                    <td>
                      <span [class]="badgeClass(p.status)">{{ p.status }}</span>
                      @if (p.rejectionReason) { <div class="mn-pr-sub" style="color:#dc2626;">Reason: {{ p.rejectionReason }}</div> }
                    </td>
                    <td class="mn-pr-actions-cell">
                      @if (p.status === 'Draft' || p.status === 'Rejected') {
                        <button type="button" class="mn-pr-btn-sm" (click)="editPayrollDraft(p)">Edit</button>
                        <button type="button" class="mn-pr-btn-teal" (click)="submitPayroll(p)">Submit for Approval</button>
                      } @else if (p.status === 'Approved' || p.status === 'Payment Pending') {
                        <button type="button" class="mn-pr-btn-primary" (click)="openPaymentModal(p)">Record Payment</button>
                      }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="8" class="mn-pr-empty">No payroll submissions yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 8. SALARY SLIPS -->
      @if (activeTab === 'salary-slips') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Finalized Salary Slips ({{ approvedPayrolls().length }})</h3>
              <p>Salary slips are issued only after Hospital Admin approval.</p>
            </div>
            <input class="mn-pr-input" [(ngModel)]="searchTerm" placeholder="Search employee, month, slip #..." />
          </div>
          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead><tr><th>Slip #</th><th>Employee</th><th>Month</th><th>Net Salary</th><th>Approval</th><th>Payment</th><th>Actions</th></tr></thead>
              <tbody>
                @for (p of filterRows(approvedPayrolls()); track p.id) {
                  <tr>
                    <td><code>{{ p.slipNo }}</code></td>
                    <td><strong>{{ p.employeeName }}</strong><div class="mn-pr-sub">{{ p.employeeCode }} &bull; {{ p.designation }}</div></td>
                    <td>{{ p.month }}</td>
                    <td><strong>₹{{ p.netSalary | number:'1.0-0' }}</strong></td>
                    <td><span class="mn-pr-status is-ok">Approved</span></td>
                    <td><span [class]="badgeClass(p.status)">{{ p.status }}</span></td>
                    <td class="mn-pr-actions-cell">
                      <button type="button" class="mn-pr-btn-sm" (click)="viewSlip(p)">View Slip</button>
                      <button type="button" class="mn-pr-btn-teal" (click)="printOrDownloadSlip(p)">Print / PDF</button>
                    </td>
                  </tr>
                } @empty { <tr><td colspan="7" class="mn-pr-empty">No approved salary slips issued yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 9. SALARY PAYMENTS -->
      @if (activeTab === 'salary-payments') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Approved Salaries Ready for Payment ({{ payablePayrolls().length }})</h3>
              <p>A verified UTR / Transaction ID or Bank Reference Number is mandatory before marking as Paid.</p>
            </div>
          </div>
          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead><tr><th>Payroll #</th><th>Employee</th><th>Month</th><th>Net Payable</th><th>Approved By</th><th>Action</th></tr></thead>
              <tbody>
                @for (p of payablePayrolls(); track p.id) {
                  <tr>
                    <td><code>{{ p.payrollNo }}</code></td>
                    <td><strong>{{ p.employeeName }}</strong><div class="mn-pr-sub">{{ p.designation }}</div></td>
                    <td>{{ p.month }}</td>
                    <td><strong>₹{{ p.netSalary | number:'1.0-0' }}</strong></td>
                    <td>{{ p.approvedByName || 'Hospital Admin' }}</td>
                    <td><button type="button" class="mn-pr-btn-primary" (click)="openPaymentModal(p)">Record Payment</button></td>
                  </tr>
                } @empty { <tr><td colspan="6" class="mn-pr-empty">No approved salaries pending payment.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>

        <div class="mn-pr-card">
          <div class="mn-pr-head"><div><h3>Salary Payment History ({{ (data?.payments || []).length }})</h3></div></div>
          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead><tr><th>Receipt #</th><th>Employee</th><th>Month</th><th>Amount</th><th>Method</th><th>UTR / Bank Ref</th><th>Date</th></tr></thead>
              <tbody>
                @for (pm of data?.payments || []; track pm.id) {
                  <tr>
                    <td><code>{{ pm.receiptNo }}</code></td>
                    <td><strong>{{ pm.employeeName }}</strong></td>
                    <td>{{ pm.month }}</td>
                    <td><strong>₹{{ pm.amount | number:'1.0-0' }}</strong></td>
                    <td>{{ pm.paymentMethod }}</td>
                    <td><code>{{ pm.transactionId || pm.bankReferenceNo }}</code></td>
                    <td>{{ pm.paymentDate }}</td>
                  </tr>
                } @empty { <tr><td colspan="7" class="mn-pr-empty">No salary payments recorded yet.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 10. PAYROLL HISTORY -->
      @if (activeTab === 'payroll-history') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Complete Payroll History ({{ filterHistory().length }})</h3>
              <p>Finalized payroll and payment records are permanently retained for audit compliance.</p>
            </div>
            <div class="mn-pr-controls">
              <input class="mn-pr-input" [(ngModel)]="searchTerm" placeholder="Search employee, month, #..." />
              <select class="mn-pr-input" [(ngModel)]="statusFilter">
                <option value="">All Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>
          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead><tr><th>Payroll #</th><th>Employee</th><th>Month</th><th>Gross</th><th>Deductions</th><th>Bonus</th><th>Net</th><th>Status</th><th>Payment Ref</th></tr></thead>
              <tbody>
                @for (p of filterHistory(); track p.id) {
                  <tr>
                    <td><code>{{ p.payrollNo }}</code></td>
                    <td><strong>{{ p.employeeName }}</strong><div class="mn-pr-sub">{{ p.department }}</div></td>
                    <td>{{ p.month }}</td>
                    <td>₹{{ p.grossSalary | number:'1.0-0' }}</td>
                    <td>₹{{ p.deductionsTotal | number:'1.0-0' }}</td>
                    <td>₹{{ p.bonusTotal | number:'1.0-0' }}</td>
                    <td><strong>₹{{ p.netSalary | number:'1.0-0' }}</strong></td>
                    <td><span [class]="badgeClass(p.status)">{{ p.status }}</span></td>
                    <td>{{ p.payment?.transactionId || p.payment?.bankReferenceNo || '—' }}</td>
                  </tr>
                } @empty { <tr><td colspan="9" class="mn-pr-empty">No payroll history records.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- 11. EMPLOYEE FINANCIAL REPORTS -->
      @if (activeTab === 'payroll-reports') {
        <div class="mn-pr-card">
          <div class="mn-pr-head">
            <div>
              <h3>Employee Financial &amp; Payroll Reports</h3>
              <p>{{ data?.hospitalContext?.organizationName }} &bull; Export to Excel (CSV) or Print PDF</p>
            </div>
            <div class="mn-pr-controls">
              <select class="mn-pr-input" [(ngModel)]="reportType">
                <option value="monthly">Monthly Payroll Report</option>
                <option value="daily">Daily Payment Report</option>
                <option value="annual">Annual Salary Report</option>
                <option value="employee">Employee-wise Salary Report</option>
                <option value="pending">Pending Salary Report</option>
                <option value="deductions">Salary Deduction Report</option>
                <option value="bonuses">Bonus &amp; Incentive Report</option>
              </select>
              <button type="button" class="mn-pr-btn-sm" (click)="exportCsv()">Export Excel (CSV)</button>
              <button type="button" class="mn-pr-btn-primary" (click)="printReport()">Print / PDF</button>
            </div>
          </div>

          <div class="mn-pr-kpi-grid" style="margin-bottom:16px;">
            <div class="mn-pr-kpi is-blue"><span>Total Payroll Expenses</span><strong>₹{{ data?.summary?.paidSalaries ?? 0 | number:'1.0-0' }}</strong></div>
            <div class="mn-pr-kpi is-amber"><span>Pending Salary Liability</span><strong>₹{{ data?.summary?.pendingSalaryPayments ?? 0 | number:'1.0-0' }}</strong></div>
            <div class="mn-pr-kpi is-red"><span>Total Deductions</span><strong>₹{{ data?.summary?.totalSalaryDeductions ?? 0 | number:'1.0-0' }}</strong></div>
            <div class="mn-pr-kpi is-teal"><span>Total Bonuses</span><strong>₹{{ data?.summary?.totalBonuses ?? 0 | number:'1.0-0' }}</strong></div>
          </div>

          <div class="mn-pr-table-wrap">
            <table class="mn-pr-table">
              <thead><tr><th>Reference</th><th>Employee</th><th>Department</th><th>Month / Date</th><th>Gross / Amount</th><th>Deductions</th><th>Net / Status</th></tr></thead>
              <tbody>
                @for (r of reportRows(); track $index) {
                  <tr>
                    <td><code>{{ r.ref }}</code></td><td><strong>{{ r.employee }}</strong></td><td>{{ r.dept }}</td>
                    <td>{{ r.period }}</td><td>₹{{ r.gross | number:'1.0-0' }}</td><td>₹{{ r.deduction | number:'1.0-0' }}</td>
                    <td><strong>₹{{ r.net | number:'1.0-0' }}</strong> ({{ r.status }})</td>
                  </tr>
                } @empty { <tr><td colspan="7" class="mn-pr-empty">No report rows available for this selection.</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- MODALS -->
      @if (activeModal) {
        <div class="mn-pr-modal-backdrop" (click)="closeModal()">
          <div class="mn-pr-modal" (click)="$event.stopPropagation()">
            <div class="mn-pr-modal-head">
              <h3>{{ modalTitle() }}</h3>
              <button type="button" class="mn-pr-close" (click)="closeModal()">✕</button>
            </div>

            @if (activeModal === 'structure') {
              <form class="mn-pr-form" (ngSubmit)="saveStructure()">
                <div class="mn-pr-field">
                  <label>Employee</label>
                  <select class="mn-pr-input" [(ngModel)]="strForm.employeeId" name="strEmp">
                    <option value="">-- Designation Template --</option>
                    @for (e of data?.employees || []; track e.employeeId) { <option [value]="e.employeeId">{{ e.fullName }} ({{ e.roleName }})</option> }
                  </select>
                </div>
                <div class="mn-pr-field"><label>Designation *</label><input class="mn-pr-input" [(ngModel)]="strForm.designation" name="strDesig" required /></div>
                <div class="mn-pr-field"><label>Department</label><input class="mn-pr-input" [(ngModel)]="strForm.department" name="strDept" /></div>
                <div class="mn-pr-field">
                  <label>Employment Type</label>
                  <select class="mn-pr-input" [(ngModel)]="strForm.employmentType" name="strType">
                    <option value="Full-Time">Full-Time</option><option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option><option value="Visiting">Visiting</option>
                  </select>
                </div>
                <div class="mn-pr-field"><label>Basic Salary (₹) *</label><input type="number" min="0" class="mn-pr-input" [(ngModel)]="strForm.basicSalary" name="strBasic" required /></div>
                <div class="mn-pr-field"><label>HRA (₹)</label><input type="number" min="0" class="mn-pr-input" [(ngModel)]="strForm.hra" name="strHra" /></div>
                <div class="mn-pr-field"><label>DA (₹)</label><input type="number" min="0" class="mn-pr-input" [(ngModel)]="strForm.da" name="strDa" /></div>
                <div class="mn-pr-field"><label>Travel Allowance (₹)</label><input type="number" min="0" class="mn-pr-input" [(ngModel)]="strForm.travelAllowance" name="strTa" /></div>
                <div class="mn-pr-field"><label>Medical Allowance (₹)</label><input type="number" min="0" class="mn-pr-input" [(ngModel)]="strForm.medicalAllowance" name="strMa" /></div>
                <div class="mn-pr-field"><label>Other Allowances (₹)</label><input type="number" min="0" class="mn-pr-input" [(ngModel)]="strForm.otherAllowances" name="strOa" /></div>
                <div class="mn-pr-field"><label>Provident Fund (PF) (₹)</label><input type="number" min="0" class="mn-pr-input" [(ngModel)]="strForm.pf" name="strPf" /></div>
                <div class="mn-pr-field"><label>Professional Tax (₹)</label><input type="number" min="0" class="mn-pr-input" [(ngModel)]="strForm.professionalTax" name="strPt" /></div>
                <div class="mn-pr-field"><label>Other Deductions (₹)</label><input type="number" min="0" class="mn-pr-input" [(ngModel)]="strForm.otherDeductions" name="strOd" /></div>
                <div class="mn-pr-field">
                  <label>Status</label>
                  <select class="mn-pr-input" [(ngModel)]="strForm.status" name="strSt">
                    <option value="Draft">Draft</option><option value="Active">Active</option>
                  </select>
                </div>
                <div class="mn-pr-form-actions"><button type="submit" class="mn-pr-btn-primary" [disabled]="saving">Save Salary Structure</button></div>
              </form>
            }

            @if (activeModal === 'addDeduction') {
              <form class="mn-pr-form" (ngSubmit)="saveDeduction()">
                <div class="mn-pr-field">
                  <label>Employee *</label>
                  <select class="mn-pr-input" [(ngModel)]="dedForm.employeeId" name="dedEmp" required>
                    @for (e of data?.employees || []; track e.employeeId) { <option [value]="e.employeeId">{{ e.fullName }}</option> }
                  </select>
                </div>
                <div class="mn-pr-field"><label>Month *</label><input type="month" class="mn-pr-input" [(ngModel)]="dedForm.month" name="dedMonth" required /></div>
                <div class="mn-pr-field">
                  <label>Deduction Type</label>
                  <select class="mn-pr-input" [(ngModel)]="dedForm.type" name="dedType">
                    <option value="Loan / Advance">Loan / Advance</option>
                    <option value="Tax / Statutory">Tax / Statutory</option>
                    <option value="Attendance">Attendance</option>
                    <option value="Unpaid Leave">Unpaid Leave</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div class="mn-pr-field"><label>Amount (₹) *</label><input type="number" min="1" class="mn-pr-input" [(ngModel)]="dedForm.amount" name="dedAmt" required /></div>
                <div class="mn-pr-field"><label>Reason *</label><input class="mn-pr-input" [(ngModel)]="dedForm.reason" name="dedReason" required /></div>
                <div class="mn-pr-form-actions"><button type="submit" class="mn-pr-btn-primary" [disabled]="saving">Record Deduction</button></div>
              </form>
            }

            @if (activeModal === 'bonus') {
              <form class="mn-pr-form" (ngSubmit)="saveBonus(false)">
                <div class="mn-pr-field">
                  <label>Employee *</label>
                  <select class="mn-pr-input" [(ngModel)]="bonusForm.employeeId" name="bonEmp" required>
                    @for (e of data?.employees || []; track e.employeeId) { <option [value]="e.employeeId">{{ e.fullName }}</option> }
                  </select>
                </div>
                <div class="mn-pr-field"><label>Month *</label><input type="month" class="mn-pr-input" [(ngModel)]="bonusForm.month" name="bonMonth" required /></div>
                <div class="mn-pr-field">
                  <label>Category</label>
                  <select class="mn-pr-input" [(ngModel)]="bonusForm.category" name="bonCat">
                    <option value="Bonus">Bonus</option><option value="Incentive">Incentive</option>
                    <option value="Overtime">Overtime</option><option value="Performance">Performance</option>
                  </select>
                </div>
                <div class="mn-pr-field"><label>Amount (₹) *</label><input type="number" min="1" class="mn-pr-input" [(ngModel)]="bonusForm.amount" name="bonAmt" required /></div>
                <div class="mn-pr-field"><label>Description</label><input class="mn-pr-input" [(ngModel)]="bonusForm.description" name="bonDesc" /></div>
                <div class="mn-pr-form-actions">
                  <button type="submit" class="mn-pr-btn-sm" [disabled]="saving">Save Draft</button>
                  <button type="button" class="mn-pr-btn-primary" [disabled]="saving" (click)="saveBonus(true)">Submit for Approval</button>
                </div>
              </form>
            }

            @if (activeModal === 'payment') {
              <form class="mn-pr-form" (ngSubmit)="submitPayment()">
                <div class="mn-pr-field"><label>Employee</label><input class="mn-pr-input" [ngModel]="selectedPayroll?.employeeName" name="payEmp" readonly disabled /></div>
                <div class="mn-pr-field"><label>Net Salary Payable</label><input class="mn-pr-input" [ngModel]="'₹' + (selectedPayroll?.netSalary || 0)" name="payAmt" readonly disabled /></div>
                <div class="mn-pr-field"><label>Payment Date *</label><input type="date" class="mn-pr-input" [(ngModel)]="payForm.paymentDate" name="payDate" required /></div>
                <div class="mn-pr-field">
                  <label>Payment Method *</label>
                  <select class="mn-pr-input" [(ngModel)]="payForm.paymentMethod" name="payMeth" required>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="NEFT">NEFT</option>
                    <option value="RTGS">RTGS</option>
                    <option value="IMPS">IMPS</option>
                    <option value="UPI">UPI</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Other Authorized Methods">Other Authorized Methods</option>
                  </select>
                </div>
                <div class="mn-pr-field"><label>Bank Reference Number</label><input class="mn-pr-input" [(ngModel)]="payForm.bankReferenceNo" name="payRef" placeholder="e.g. BANK-REF-9021" /></div>
                <div class="mn-pr-field"><label>UTR / Transaction ID *</label><input class="mn-pr-input" [(ngModel)]="payForm.transactionId" name="payTxn" placeholder="e.g. UTR1234567890" required /></div>
                <div class="mn-pr-form-actions"><button type="submit" class="mn-pr-btn-primary" [disabled]="saving">Confirm &amp; Mark Paid</button></div>
              </form>
            }

            @if (activeModal === 'slip' && selectedPayroll) {
              <div class="mn-pr-slip-box" id="printableSalarySlip">
                <div class="mn-pr-slip-header">
                  <div>
                    <h4 style="margin:0;">{{ selectedPayroll.hospitalName }}</h4>
                    <small>Official Employee Salary Slip &bull; {{ selectedPayroll.month }}</small>
                  </div>
                  <div style="text-align:right;">
                    <div><strong>Slip #:</strong> {{ selectedPayroll.slipNo }}</div>
                    <div><strong>Status:</strong> {{ selectedPayroll.status }}</div>
                  </div>
                </div>
                <div class="mn-pr-slip-grid">
                  <div><span>Employee Name:</span> <strong>{{ selectedPayroll.employeeName }}</strong></div>
                  <div><span>Employee ID:</span> <strong>{{ selectedPayroll.employeeCode }}</strong></div>
                  <div><span>Designation:</span> <strong>{{ selectedPayroll.designation }}</strong></div>
                  <div><span>Department:</span> <strong>{{ selectedPayroll.department }}</strong></div>
                  <div><span>Approval Status:</span> <strong>Approved ({{ selectedPayroll.approvedByName || 'Admin' }})</strong></div>
                  <div><span>Payment Status:</span> <strong>{{ selectedPayroll.status }}</strong></div>
                </div>
                <table class="mn-pr-table" style="margin-top:12px;">
                  <thead><tr><th>Earnings</th><th>Amount</th><th>Deductions</th><th>Amount</th></tr></thead>
                  <tbody>
                    <tr><td>Basic Salary</td><td>₹{{ selectedPayroll.basicSalary | number:'1.0-0' }}</td><td>Attendance / Unpaid Leave</td><td>₹{{ selectedPayroll.attendanceDeduction | number:'1.0-0' }}</td></tr>
                    <tr><td>Allowances (HRA/DA/TA/MA)</td><td>₹{{ selectedPayroll.allowancesTotal | number:'1.0-0' }}</td><td>PF / PT / Other Deductions</td><td>₹{{ (selectedPayroll.deductionsTotal - selectedPayroll.attendanceDeduction) | number:'1.0-0' }}</td></tr>
                    <tr><td>Bonus &amp; Overtime</td><td>₹{{ (selectedPayroll.bonusTotal + selectedPayroll.overtimePay) | number:'1.0-0' }}</td><td></td><td></td></tr>
                    <tr><td><strong>Gross Salary</strong></td><td><strong>₹{{ selectedPayroll.grossSalary | number:'1.0-0' }}</strong></td><td><strong>Total Deductions</strong></td><td><strong>₹{{ selectedPayroll.deductionsTotal | number:'1.0-0' }}</strong></td></tr>
                  </tbody>
                </table>
                <div class="mn-pr-slip-net">Net Payable Salary: <strong>₹{{ selectedPayroll.netSalary | number:'1.0-0' }}</strong></div>
                @if (selectedPayroll.payment) {
                  <div class="mn-pr-sub" style="margin-top:8px;">Paid via {{ selectedPayroll.payment.paymentMethod }} on {{ selectedPayroll.payment.paymentDate }} &bull; Ref: {{ selectedPayroll.payment.transactionId || selectedPayroll.payment.bankReferenceNo }} &bull; Receipt: {{ selectedPayroll.payment.receiptNo }}</div>
                }
                <div class="mn-pr-form-actions" style="margin-top:14px;">
                  <button type="button" class="mn-pr-btn-primary" (click)="printReport()">Print / Save PDF</button>
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .mn-pr-wrap { display: flex; flex-direction: column; gap: 16px; }
    .mn-pr-loading-bar { height: 4px; width: 100%; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
    .mn-pr-loading-fill { height: 100%; width: 35%; background: linear-gradient(90deg, #0ea5e9, #14b8a6); border-radius: 999px; animation: mnPrSlide 1.1s ease-in-out infinite; }
    @keyframes mnPrSlide { 0% { transform: translateX(-100%); } 100% { transform: translateX(380%); } }
    .mn-pr-section-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; background: var(--mn-bg-card, #fff); border: 1px solid var(--mn-border-color, #e2e8f0); border-radius: 16px; padding: 14px 18px; }
    .mn-pr-section-head h3 { margin: 0; font-size: 16px; }
    .mn-pr-section-head p { margin: 2px 0 0; font-size: 12px; color: #64748b; }
    .mn-pr-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 12px; }
    .mn-pr-kpi { background: var(--mn-bg-card, #fff); border: 1px solid var(--mn-border-color, #e2e8f0); border-left: 4px solid #0ea5e9; border-radius: 14px; padding: 14px 16px; cursor: pointer; transition: transform .15s ease, box-shadow .15s ease; box-shadow: 0 2px 8px rgba(15, 23, 42, .03); }
    .mn-pr-kpi:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(2, 132, 199, .09); }
    .mn-pr-kpi.is-green { border-left-color: #16a34a; } .mn-pr-kpi.is-teal { border-left-color: #0d9488; }
    .mn-pr-kpi.is-amber { border-left-color: #d97706; } .mn-pr-kpi.is-red { border-left-color: #dc2626; } .mn-pr-kpi.is-indigo { border-left-color: #4f46e5; }
    .mn-pr-kpi span { display: block; font-size: 11.5px; font-weight: 600; color: #64748b; }
    .mn-pr-kpi strong { display: block; font-size: 21px; margin-top: 4px; letter-spacing: -.01em; }
    .mn-pr-card { background: var(--mn-bg-card, #fff); border: 1px solid var(--mn-border-color, #e2e8f0); border-radius: 16px; padding: 18px; box-shadow: 0 2px 10px rgba(15, 23, 42, .03); }
    .mn-pr-dup-warn { flex: 1; background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; border-radius: 10px; padding: 8px 12px; font-size: 12.5px; font-weight: 500; }
    .mn-pr-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; margin-bottom: 12px; }
    .mn-pr-head h3 { margin: 0; font-size: 16px; }
    .mn-pr-head p { margin: 3px 0 0; font-size: 12.5px; color: #64748b; }
    .mn-pr-controls { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .mn-pr-input { border: 1px solid #cbd5e1; border-radius: 10px; padding: 7px 10px; font-size: 13px; background: var(--mn-bg-card, #fff); color: inherit; }
    .mn-pr-btn-primary { border: 0; border-radius: 10px; padding: 8px 14px; background: #0284c7; color: #fff; font-weight: 600; font-size: 13px; cursor: pointer; }
    .mn-pr-btn-teal { border: 0; border-radius: 8px; padding: 6px 10px; background: #0d9488; color: #fff; font-size: 12px; font-weight: 600; cursor: pointer; }
    .mn-pr-btn-sm { border: 1px solid #cbd5e1; border-radius: 8px; padding: 6px 10px; background: transparent; font-size: 12px; cursor: pointer; color: inherit; }
    .mn-pr-table-wrap { overflow-x: auto; }
    .mn-pr-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .mn-pr-table th, .mn-pr-table td { text-align: left; padding: 10px; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
    .mn-pr-table th { font-size: 11.5px; text-transform: uppercase; color: #64748b; }
    .mn-pr-sub { font-size: 11.5px; color: #64748b; margin-top: 2px; }
    .mn-pr-actions-cell { display: flex; gap: 6px; flex-wrap: wrap; }
    .mn-pr-status { display: inline-block; padding: 3px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; }
    .mn-pr-status.is-ok { background: #dcfce7; color: #166534; }
    .mn-pr-status.is-warn { background: #fef3c7; color: #92400e; }
    .mn-pr-status.is-bad { background: #fee2e2; color: #991b1b; }
    .mn-pr-empty { text-align: center; padding: 20px; color: #64748b; }
    .mn-pr-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .mn-pr-field { display: flex; flex-direction: column; gap: 4px; }
    .mn-pr-field label { font-size: 12px; font-weight: 600; color: #475569; }
    .mn-pr-form-actions { grid-column: 1 / -1; display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px; }
    .mn-pr-calc-box { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px; }
    .mn-pr-calc-box span { display: block; font-size: 11.5px; color: #64748b; }
    .mn-pr-calc-box strong { font-size: 16px; }
    .mn-pr-calc-box .is-net strong { color: #0284c7; font-size: 18px; }
    .mn-pr-modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, .5); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1200; }
    .mn-pr-modal { background: var(--mn-bg-card, #fff); border-radius: 16px; padding: 18px; width: min(760px, 100%); max-height: 90vh; overflow-y: auto; }
    .mn-pr-modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .mn-pr-modal-head h3 { margin: 0; font-size: 16px; }
    .mn-pr-close { border: 0; background: transparent; font-size: 18px; cursor: pointer; color: inherit; }
    .mn-pr-slip-box { border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px; background: #fff; color: #0f172a; }
    .mn-pr-slip-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0284c7; padding-bottom: 10px; margin-bottom: 12px; }
    .mn-pr-slip-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px; font-size: 13px; }
    .mn-pr-slip-net { margin-top: 12px; padding: 10px 14px; background: #f0f9ff; border-radius: 10px; font-size: 16px; text-align: right; color: #0369a1; }
  `],
})
export class AccountantPayrollComponent implements OnInit, OnChanges {
  @Input() activeTab = 'overview';
  @Input() hospitalId = '';

  loading = false;
  saving = false;
  selectedMonth = new Date().toISOString().slice(0, 7);
  searchTerm = '';
  roleFilter = '';
  deptFilter = '';
  statusFilter = '';
  reportType = 'monthly';
  data: any = null;

  activeModal: 'structure' | 'addDeduction' | 'bonus' | 'payment' | 'slip' | null = null;
  editingId: string | null = null;
  selectedPayroll: any = null;

  strForm: any = { employeeId: '', designation: '', department: '', employmentType: 'Full-Time', basicSalary: 0, hra: 0, da: 0, travelAllowance: 0, medicalAllowance: 0, otherAllowances: 0, pf: 0, professionalTax: 200, otherDeductions: 0, status: 'Active' };
  genForm: any = { id: '', employeeId: '', month: new Date().toISOString().slice(0, 7), basicSalary: 0, hra: 0, da: 0, otherAllowances: 0, presentDays: 26, absentDays: 0, approvedLeaves: 0, unpaidLeaves: 0, overtimeHours: 0, bonusTotal: 0, pf: 0, professionalTax: 200, otherDeductions: 0 };
  dedForm: any = { employeeId: '', month: new Date().toISOString().slice(0, 7), type: 'Loan / Advance', amount: 0, reason: '' };
  bonusForm: any = { employeeId: '', month: new Date().toISOString().slice(0, 7), category: 'Bonus', amount: 0, description: '' };
  payForm: any = { paymentDate: new Date().toISOString().slice(0, 10), paymentMethod: 'Bank Transfer', bankReferenceNo: '', transactionId: '' };

  constructor(
    private readonly http: HttpClient,
    private readonly cdr: ChangeDetectorRef,
    private readonly toast: ToastService,
    private readonly router: Router,
    private readonly auth: AuthService,
  ) {}

  ngOnInit(): void {
    this.loadPayroll();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['hospitalId'] && !changes['hospitalId'].firstChange) {
      this.loadPayroll();
    }
  }

  goTab(tab: string): void {
    const role = this.auth.currentUser()?.role || 'staff';
    void this.router.navigateByUrl(`/${role}/accountant/${tab}`);
  }

  loadPayroll(): void {
    this.loading = true;
    this.http.get<any>(API_ENDPOINTS.hospitalStaff.payrollOverview(this.selectedMonth))
      .pipe(finalize(() => { this.loading = false; this.cdr.markForCheck(); }))
      .subscribe({
        next: (res) => { this.data = res; this.cdr.markForCheck(); },
        error: (err) => this.toast.error(err?.error?.message || 'Failed to load payroll data.'),
      });
  }

  uniqueRoles(): string[] {
    return Array.from(new Set((this.data?.employees || []).map((e: any) => String(e.roleName || '')))).filter(Boolean) as string[];
  }

  uniqueDepartments(): string[] {
    return Array.from(new Set((this.data?.employees || []).map((e: any) => String(e.department || '')))).filter(Boolean) as string[];
  }

  filteredEmployees(): any[] {
    const q = this.searchTerm.trim().toLowerCase();
    return (this.data?.employees || []).filter((e: any) => {
      if (this.roleFilter && e.roleName !== this.roleFilter) return false;
      if (this.deptFilter && e.department !== this.deptFilter) return false;
      if (!q) return true;
      return `${e.fullName} ${e.employeeCode} ${e.roleName} ${e.department}`.toLowerCase().includes(q);
    });
  }

  filterRows(rows: any[]): any[] {
    const q = this.searchTerm.trim().toLowerCase();
    return !q ? rows : rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }

  filterHistory(): any[] {
    return this.filterRows((this.data?.payrolls || []).filter((p: any) => !this.statusFilter || p.status === this.statusFilter));
  }

  monthPayrolls(): any[] {
    return (this.data?.payrolls || []).filter((p: any) => p.month === this.selectedMonth);
  }

  openEditById(id: string): void {
    const p = (this.data?.payrolls || []).find((x: any) => x.id === id);
    if (p) this.editPayrollDraft(p);
  }

  openPaymentById(id: string): void {
    const p = (this.data?.payrolls || []).find((x: any) => x.id === id);
    if (p) this.openPaymentModal(p);
  }

  openSlipById(id: string): void {
    const p = (this.data?.payrolls || []).find((x: any) => x.id === id);
    if (p) this.viewSlip(p);
  }

  approvedPayrolls(): any[] {
    return (this.data?.payrolls || []).filter((p: any) => ['Approved', 'Payment Pending', 'Paid'].includes(p.status));
  }

  payablePayrolls(): any[] {
    return (this.data?.payrolls || []).filter((p: any) => ['Approved', 'Payment Pending'].includes(p.status));
  }

  badgeClass(s: string): string {
    const l = (s || '').toLowerCase();
    if (l.includes('approv') || l === 'paid' || l === 'active') return 'mn-pr-status is-ok';
    if (l.includes('reject') || l.includes('cancel') || l.includes('inactive')) return 'mn-pr-status is-bad';
    return 'mn-pr-status is-warn';
  }

  openModal(name: 'structure' | 'addDeduction' | 'bonus' | 'payment' | 'slip'): void {
    this.activeModal = name;
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.activeModal = null;
    this.editingId = null;
    this.selectedPayroll = null;
  }

  modalTitle(): string {
    const map: Record<string, string> = {
      structure: this.editingId ? 'Edit Draft Salary Structure' : 'Configure Salary Structure',
      addDeduction: 'Add Authorized Deduction',
      bonus: this.editingId ? 'Edit Bonus / Incentive' : 'Add Bonus / Incentive',
      payment: 'Record Salary Payment',
      slip: 'Official Employee Salary Slip',
    };
    return map[this.activeModal || ''] || 'Payroll';
  }

  openStructureModal(emp?: any): void {
    this.editingId = null;
    this.strForm = {
      employeeId: emp?.employeeId || '',
      designation: emp?.designation || '',
      department: emp?.department || 'General Hospital',
      employmentType: emp?.employmentType || 'Full-Time',
      basicSalary: emp?.basicSalary || 25000,
      hra: 5000,
      da: 2000,
      travelAllowance: 1500,
      medicalAllowance: 1500,
      otherAllowances: 0,
      pf: Math.round(((emp?.basicSalary || 25000) * (this.data?.rules?.defaultPfPercent ?? 12)) / 100),
      professionalTax: this.data?.rules?.defaultProfessionalTax ?? 200,
      otherDeductions: 0,
      status: 'Active',
    };
    this.openModal('structure');
  }

  editStructure(s: any): void {
    this.editingId = s.id;
    this.strForm = { ...s };
    this.openModal('structure');
  }

  saveStructure(): void {
    const req$ = this.editingId
      ? this.http.patch(API_ENDPOINTS.hospitalStaff.payrollStructure(this.editingId), this.strForm)
      : this.http.post(API_ENDPOINTS.hospitalStaff.payrollStructures, this.strForm);
    this.runSave(req$, 'Salary structure saved.');
  }

  startGenerateFor(emp: any): void {
    this.genForm.id = '';
    this.genForm.employeeId = emp.employeeId;
    this.genForm.month = this.selectedMonth;
    this.onGenEmployeeChange();
    this.goTab('generate-salary');
  }

  onGenEmployeeChange(): void {
    if (!this.genForm.employeeId || !this.data) return;
    const str = (this.data.structures || []).find((s: any) => s.employeeId === this.genForm.employeeId && s.status === 'Active')
      || (this.data.structures || []).find((s: any) => s.employeeId === this.genForm.employeeId);
    const att = (this.data.attendanceSummary || []).find((a: any) => a.employeeId === this.genForm.employeeId);
    const approvedBonuses = (this.data.bonuses || [])
      .filter((b: any) => b.employeeId === this.genForm.employeeId && b.month === this.genForm.month && b.status === 'Approved')
      .reduce((sum: number, b: any) => sum + Number(b.amount || 0), 0);
    const manualDed = (this.data.deductions || [])
      .filter((d: any) => d.employeeId === this.genForm.employeeId && d.month === this.genForm.month)
      .reduce((sum: number, d: any) => sum + Number(d.amount || 0), 0);

    if (str) {
      this.genForm.basicSalary = Number(str.basicSalary || 0);
      this.genForm.hra = Number(str.hra || 0);
      this.genForm.da = Number(str.da || 0);
      this.genForm.otherAllowances = Number(str.travelAllowance || 0) + Number(str.medicalAllowance || 0) + Number(str.otherAllowances || 0);
      this.genForm.pf = Number(str.pf || 0);
      this.genForm.professionalTax = Number(str.professionalTax || 0);
      this.genForm.otherDeductions = Number(str.otherDeductions || 0) + manualDed;
    } else {
      this.genForm.otherDeductions = manualDed;
    }
    this.genForm.absentDays = att?.absentDays || 0;
    this.genForm.unpaidLeaves = att?.unpaidLeaves || 0;
    this.genForm.approvedLeaves = att?.approvedLeaves || 0;
    this.genForm.presentDays = Math.max(0, (this.data.rules?.workingDaysPerMonth ?? 26) - this.genForm.absentDays - this.genForm.unpaidLeaves);
    this.genForm.bonusTotal = approvedBonuses;
  }

  previewGross(): number {
    const ot = Number(this.genForm.overtimeHours || 0) * Number(this.data?.rules?.overtimeHourlyRate ?? 250);
    return Number(this.genForm.basicSalary || 0) + Number(this.genForm.hra || 0) + Number(this.genForm.da || 0) + Number(this.genForm.otherAllowances || 0) + Number(this.genForm.bonusTotal || 0) + ot;
  }

  previewAttendanceDed(): number {
    const wd = Math.max(1, Number(this.data?.rules?.workingDaysPerMonth ?? 26));
    const abs = Number(this.genForm.absentDays || 0) + Number(this.genForm.unpaidLeaves || 0);
    return Math.round((abs / wd) * Number(this.genForm.basicSalary || 0));
  }

  previewTotalDed(): number {
    return this.previewAttendanceDed() + Number(this.genForm.pf || 0) + Number(this.genForm.professionalTax || 0) + Number(this.genForm.otherDeductions || 0);
  }

  previewNet(): number {
    return Math.max(0, this.previewGross() - this.previewTotalDed());
  }

  existingMonthPayroll(): any | null {
    if (!this.genForm.employeeId || !this.genForm.month) return null;
    return (this.data?.payrolls || []).find(
      (p: any) => p.employeeId === this.genForm.employeeId && p.month === this.genForm.month && p.status !== 'Cancelled',
    ) || null;
  }

  submitGenerateSalary(submitForApproval: boolean): void {
    if (!this.genForm.employeeId) { this.toast.error('Please select an employee.'); return; }
    this.runSave(
      this.http.post(API_ENDPOINTS.hospitalStaff.payrollGenerate, { ...this.genForm, submitForApproval }),
      submitForApproval ? 'Salary generated and submitted for Admin approval.' : 'Salary saved as Draft.',
    );
  }

  editPayrollDraft(p: any): void {
    this.genForm = {
      id: p.id,
      employeeId: p.employeeId,
      month: p.month,
      basicSalary: p.basicSalary,
      hra: p.allowancesBreakdown?.hra || 0,
      da: p.allowancesBreakdown?.da || 0,
      otherAllowances: (p.allowancesTotal || 0) - (p.allowancesBreakdown?.hra || 0) - (p.allowancesBreakdown?.da || 0),
      presentDays: p.presentDays || 26,
      absentDays: p.absentDays || 0,
      approvedLeaves: p.approvedLeaves || 0,
      unpaidLeaves: p.unpaidLeaves || 0,
      overtimeHours: p.overtimeHours || 0,
      bonusTotal: p.bonusTotal || 0,
      pf: p.deductionsBreakdown?.pf || 0,
      professionalTax: p.deductionsBreakdown?.professionalTax || 0,
      otherDeductions: p.otherDeductions || 0,
    };
    this.goTab('generate-salary');
  }

  submitPayroll(p: any): void {
    this.runSave(this.http.post(API_ENDPOINTS.hospitalStaff.payrollSubmit(p.id), {}), 'Payroll submitted for Hospital Admin approval.');
  }

  saveDeduction(): void {
    this.runSave(this.http.post(API_ENDPOINTS.hospitalStaff.payrollDeductions, this.dedForm), 'Authorized deduction recorded.');
  }

  openBonusModal(b?: any): void {
    this.editingId = b?.id || null;
    this.bonusForm = b
      ? { employeeId: b.employeeId, month: b.month, category: b.category, amount: b.amount, description: b.description || '' }
      : { employeeId: this.data?.employees?.[0]?.employeeId || '', month: this.selectedMonth, category: 'Bonus', amount: 0, description: '' };
    this.openModal('bonus');
  }

  saveBonus(submitForApproval: boolean): void {
    const req$ = this.editingId
      ? this.http.patch(API_ENDPOINTS.hospitalStaff.payrollBonus(this.editingId), { ...this.bonusForm, submitForApproval })
      : this.http.post(API_ENDPOINTS.hospitalStaff.payrollBonuses, { ...this.bonusForm, submitForApproval });
    this.runSave(req$, submitForApproval ? 'Bonus submitted for approval.' : 'Bonus saved as draft.');
  }

  submitBonus(b: any): void {
    this.runSave(this.http.patch(API_ENDPOINTS.hospitalStaff.payrollBonus(b.id), { ...b, submitForApproval: true }), 'Bonus submitted for approval.');
  }

  openPaymentModal(p: any): void {
    this.selectedPayroll = p;
    this.payForm = { paymentDate: new Date().toISOString().slice(0, 10), paymentMethod: 'Bank Transfer', bankReferenceNo: '', transactionId: '' };
    this.openModal('payment');
  }

  submitPayment(): void {
    if (!this.selectedPayroll) return;
    if (!this.payForm.transactionId?.trim() && !this.payForm.bankReferenceNo?.trim()) {
      this.toast.error('Please enter a verified UTR / Transaction ID or Bank Reference Number.');
      return;
    }
    this.runSave(this.http.post(API_ENDPOINTS.hospitalStaff.payrollPay(this.selectedPayroll.id), this.payForm), 'Salary payment recorded and marked Paid.');
  }

  viewSlip(p: any): void {
    this.selectedPayroll = p;
    this.openModal('slip');
  }

  printOrDownloadSlip(p: any): void {
    this.selectedPayroll = p;
    this.openModal('slip');
    setTimeout(() => window.print(), 200);
  }

  printReport(): void {
    window.print();
  }

  reportRows(): any[] {
    const payrolls = this.data?.payrolls || [];
    if (this.reportType === 'daily') {
      return (this.data?.payments || []).map((pm: any) => ({
        ref: pm.receiptNo, employee: pm.employeeName, dept: pm.paymentMethod, period: pm.paymentDate, gross: pm.amount, deduction: 0, net: pm.amount, status: 'Paid',
      }));
    }
    if (this.reportType === 'pending') {
      return payrolls.filter((p: any) => p.status !== 'Paid').map((p: any) => ({
        ref: p.payrollNo, employee: p.employeeName, dept: p.department, period: p.month, gross: p.grossSalary, deduction: p.deductionsTotal, net: p.netSalary, status: p.status,
      }));
    }
    if (this.reportType === 'deductions') {
      return (this.data?.deductions || []).map((d: any) => ({
        ref: d.type, employee: d.employeeName, dept: d.reason, period: d.month, gross: 0, deduction: d.amount, net: d.amount, status: 'Deducted',
      }));
    }
    if (this.reportType === 'bonuses') {
      return (this.data?.bonuses || []).map((b: any) => ({
        ref: b.category, employee: b.employeeName, dept: b.description || '—', period: b.month, gross: b.amount, deduction: 0, net: b.amount, status: b.status,
      }));
    }
    return payrolls.map((p: any) => ({
      ref: p.payrollNo, employee: p.employeeName, dept: p.department, period: p.month, gross: p.grossSalary, deduction: p.deductionsTotal, net: p.netSalary, status: p.status,
    }));
  }

  exportCsv(): void {
    const rows = this.reportRows();
    const header = ['Reference', 'Employee', 'Department/Detail', 'Period', 'Gross', 'Deductions', 'Net', 'Status'];
    const csv = [header.join(','), ...rows.map((r) => [r.ref, r.employee, r.dept, r.period, r.gross, r.deduction, r.net, r.status].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payroll-${this.reportType}-${this.selectedMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private runSave(obs: any, msg: string): void {
    if (this.saving) return;
    this.saving = true;
    obs.pipe(finalize(() => { this.saving = false; this.cdr.markForCheck(); })).subscribe({
      next: () => { this.closeModal(); this.toast.success(msg); this.loadPayroll(); },
      error: (err: any) => this.toast.error(err?.error?.message || 'Action failed.'),
    });
  }
}
