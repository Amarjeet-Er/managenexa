import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { API_ENDPOINTS } from '../core/api-endpoints';

@Component({
  selector: 'app-my-payslips-card',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mn-mp-card">
      <div class="mn-mp-head">
        <div>
          <h3>My Salary &amp; Payment History ({{ payrolls.length }})</h3>
          <p>Verified monthly salary status, UTR / bank references, and payment receipts for {{ hospitalName || 'your hospital' }}.</p>
        </div>
        <button type="button" class="mn-mp-btn" (click)="load()">Refresh</button>
      </div>
      <div class="mn-mp-wrap">
        <table class="mn-mp-table">
          <thead>
            <tr><th>Payroll #</th><th>Month</th><th>Gross</th><th>Deductions</th><th>Net Salary</th><th>Status</th><th>Payment Ref / Receipt</th><th>Action</th></tr>
          </thead>
          <tbody>
            @for (p of payrolls; track p.id) {
              <tr>
                <td><code>{{ p.payrollNo }}</code></td>
                <td><strong>{{ p.month }}</strong></td>
                <td>₹{{ p.grossSalary | number:'1.0-0' }}</td>
                <td>₹{{ p.deductionsTotal | number:'1.0-0' }}</td>
                <td><strong>₹{{ p.netSalary | number:'1.0-0' }}</strong></td>
                <td>
                  <span class="mn-mp-badge" [class.is-ok]="p.status === 'Paid' || p.status === 'Approved'" [class.is-bad]="p.status === 'Rejected'">
                    {{ p.status === 'Paid' ? 'Paid ✓' : p.status }}
                  </span>
                </td>
                <td>
                  @if (p.payment) {
                    <code>{{ p.payment.receiptNo }}</code> &bull; {{ p.payment.paymentMethod }} ({{ p.payment.transactionId || p.payment.bankReferenceNo }})
                  } @else { — }
                </td>
                <td>
                  @if (p.status === 'Approved' || p.status === 'Paid') {
                    <button type="button" class="mn-mp-btn" (click)="printSlip()">Print Slip</button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="mn-mp-empty">No salary records issued for your account yet.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .mn-mp-card { margin-top: 16px; background: var(--mn-bg-card, #fff); border: 1px solid var(--mn-border-color, #e2e8f0); border-radius: 16px; padding: 16px; }
    .mn-mp-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 12px; }
    .mn-mp-head h3 { margin: 0; font-size: 16px; }
    .mn-mp-head p { margin: 3px 0 0; font-size: 12.5px; color: #64748b; }
    .mn-mp-wrap { overflow-x: auto; }
    .mn-mp-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .mn-mp-table th, .mn-mp-table td { text-align: left; padding: 9px 10px; border-bottom: 1px solid #e2e8f0; }
    .mn-mp-table th { font-size: 11.5px; text-transform: uppercase; color: #64748b; }
    .mn-mp-badge { display: inline-block; padding: 3px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #fef3c7; color: #92400e; }
    .mn-mp-badge.is-ok { background: #dcfce7; color: #166534; }
    .mn-mp-badge.is-bad { background: #fee2e2; color: #991b1b; }
    .mn-mp-btn { border: 1px solid #cbd5e1; border-radius: 8px; padding: 5px 10px; background: transparent; font-size: 12px; cursor: pointer; color: inherit; }
    .mn-mp-empty { text-align: center; padding: 18px; color: #64748b; }
  `],
})
export class MyPayslipsCardComponent implements OnInit {
  hospitalName = '';
  payrolls: any[] = [];

  constructor(private readonly http: HttpClient, private readonly cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.http.get<any>(API_ENDPOINTS.hospitalStaff.myPayslips).subscribe({
      next: (res) => {
        this.hospitalName = res?.hospitalName || '';
        this.payrolls = res?.payrolls || [];
        this.cdr.markForCheck();
      },
      error: () => undefined,
    });
  }

  printSlip(): void {
    window.print();
  }
}
