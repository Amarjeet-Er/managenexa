import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { API_ENDPOINTS } from '../core/api-endpoints';
import { AuthService } from '../auth/services/auth.service';

export type RetailTab =
  | 'overview'
  | 'pos'
  | 'products'
  | 'suppliers'
  | 'customers'
  | 'sales'
  | 'finance';

@Component({
  selector: 'app-retail-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mn-rw-root">
      <div class="mn-rw-header">
        <div>
          <span class="mn-rw-badge">RETAIL &amp; COMMERCE ERP</span>
          <h2 class="mn-rw-title">{{ auth.currentUser()?.organizationName || 'Retail Store' }} Management</h2>
          <p class="mn-rw-sub">
            Fast POS billing, barcode/SKU inventory, purchase orders, suppliers, customer credit/loyalty, returns &amp; cash register.
          </p>
        </div>
        <button class="mn-sa-btn mn-sa-btn-ghost" (click)="reloadActive()" [disabled]="loading">
          {{ loading ? 'Loading...' : 'Refresh' }}
        </button>
      </div>

      <div class="mn-rw-tabs">
        @for (t of tabs; track t.key) {
          <button class="mn-rw-tab" [class.active]="activeTab === t.key" (click)="selectTab(t.key)">
            {{ t.label }}
          </button>
        }
      </div>

      @if (errorMsg) {
        <div class="mn-rw-alert mn-rw-alert-err">{{ errorMsg }}</div>
      }
      @if (successMsg) {
        <div class="mn-rw-alert mn-rw-alert-ok">{{ successMsg }}</div>
      }
      <!-- OVERVIEW: Cards only -->
      @if (activeTab === 'overview' && overview) {
        <div class="mn-sa-kpi-grid">
          <div class="mn-sa-kpi is-accent-blue">
            <span>Active Products / SKUs</span>
            <strong>{{ overview.stats.totalProducts }}</strong>
            <small class="is-blue">Inventory catalogue</small>
          </div>
          <div class="mn-sa-kpi is-accent-amber">
            <span>Low Stock Alerts</span>
            <strong>{{ overview.stats.lowStockCount }}</strong>
            <small class="is-orange">Needs reorder</small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo">
            <span>Total Sales Invoices</span>
            <strong>{{ overview.stats.totalSalesCount }}</strong>
            <small class="is-blue">POS &amp; counter bills</small>
          </div>
          <div class="mn-sa-kpi is-accent-emerald">
            <span>Gross Revenue</span>
            <strong>₹{{ overview.stats.totalRevenue | number:'1.0-2' }}</strong>
            <small class="is-green">Total sales value</small>
          </div>
          <div class="mn-sa-kpi is-accent-amber">
            <span>Total Expenses</span>
            <strong>₹{{ overview.stats.totalExpenses | number:'1.0-2' }}</strong>
            <small class="is-orange">Operating costs</small>
          </div>
          <div class="mn-sa-kpi is-accent-emerald">
            <span>Net Profit</span>
            <strong>₹{{ overview.stats.netProfit | number:'1.0-2' }}</strong>
            <small class="is-green">Revenue minus expenses</small>
          </div>
          <div class="mn-sa-kpi is-accent-blue">
            <span>Registered Customers</span>
            <strong>{{ overview.stats.totalCustomers }}</strong>
            <small class="is-blue">Loyalty &amp; credit accounts</small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo">
            <span>Open Cash Registers</span>
            <strong>{{ overview.stats.openCashSessions }}</strong>
            <small class="is-blue">Active POS counters</small>
          </div>
        </div>
      }

      <!-- POS FAST BILLING -->
      @if (activeTab === 'pos') {
        <div class="mn-rw-pos-grid">
          <div class="mn-rw-panel">
            <h3>Select Products (Barcode / Name)</h3>
            <input class="mn-sa-input" [(ngModel)]="searchTerm" placeholder="Scan barcode or search product..." />
            <div class="mn-rw-prod-list">
              @for (p of filteredProducts(); track p.id) {
                <div class="mn-rw-prod-item">
                  <div>
                    <strong>{{ p.name }}</strong>
                    <div class="mn-rw-meta">SKU: {{ p.sku }} | Stock: {{ p.stockQty }} {{ p.unit }} | ₹{{ p.sellingPrice }}</div>
                  </div>
                  <button class="mn-sa-btn mn-sa-btn-primary" (click)="addToCart(p)" [disabled]="p.stockQty <= 0">+ Add</button>
                </div>
              } @empty {
                <div class="mn-rw-empty">No products available. Add products in the Inventory tab first.</div>
              }
            </div>
          </div>

          <div class="mn-rw-panel">
            <h3>POS Cart &amp; Checkout</h3>
            @for (c of cart; track c.product.id) {
              <div class="mn-rw-cart-row">
                <span>{{ c.product.name }} (₹{{ c.product.sellingPrice }})</span>
                <div class="mn-rw-cart-qty">
                  <button class="mn-sa-btn mn-sa-btn-ghost" (click)="updateCartQty(c.product.id, -1)">-</button>
                  <span>{{ c.qty }}</span>
                  <button class="mn-sa-btn mn-sa-btn-ghost" (click)="updateCartQty(c.product.id, 1)">+</button>
                </div>
                <strong>₹{{ (c.qty * c.product.sellingPrice) | number:'1.0-2' }}</strong>
              </div>
            } @empty {
              <div class="mn-rw-empty">Cart is empty.</div>
            }

            <div class="mn-rw-checkout">
              <select class="mn-sa-input" [(ngModel)]="posPaymentMethod">
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="CREDIT">Customer Credit</option>
              </select>
              <input class="mn-sa-input" type="number" min="0" [(ngModel)]="posDiscount" placeholder="Discount ₹" />
              <div class="mn-rw-total">Total (incl. tax): <strong>₹{{ cartTotal() | number:'1.0-2' }}</strong></div>
              <button class="mn-sa-btn mn-sa-btn-primary" (click)="completePosSale()" [disabled]="!cart.length || saving">
                {{ saving ? 'Processing...' : 'Complete Sale & Generate Invoice' }}
              </button>
            </div>
          </div>
        </div>
      }

      <!-- PRODUCTS & INVENTORY -->
      @if (activeTab === 'products') {
        <div class="mn-rw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search SKU, barcode, product..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="showForm = !showForm">{{ showForm ? 'Close' : '+ Add Product' }}</button>
        </div>
        @if (showForm) {
          <form class="mn-rw-form" (ngSubmit)="createProduct()">
            <input class="mn-sa-input" [(ngModel)]="prodForm.name" name="pname" placeholder="Product Name *" required />
            <input class="mn-sa-input" [(ngModel)]="prodForm.sku" name="sku" placeholder="SKU *" required />
            <input class="mn-sa-input" [(ngModel)]="prodForm.barcode" name="barcode" placeholder="Barcode" />
            <input class="mn-sa-input" [(ngModel)]="prodForm.category" name="cat" placeholder="Category" />
            <input class="mn-sa-input" type="number" [(ngModel)]="prodForm.purchasePrice" name="pprice" placeholder="Cost Price" />
            <input class="mn-sa-input" type="number" [(ngModel)]="prodForm.sellingPrice" name="sprice" placeholder="Selling Price *" required />
            <input class="mn-sa-input" type="number" [(ngModel)]="prodForm.taxPercent" name="tax" placeholder="GST / Tax %" />
            <input class="mn-sa-input" type="number" [(ngModel)]="prodForm.stockQty" name="qty" placeholder="Opening Stock *" required />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit" [disabled]="saving">Save Product</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>SKU</th><th>Product</th><th>Category</th><th>Cost</th><th>Selling</th><th>Tax %</th><th>Stock</th></tr></thead>
            <tbody>
              @for (p of pagedRows(products); track p.id) {
                <tr>
                  <td><code>{{ p.sku }}</code></td>
                  <td><strong>{{ p.name }}</strong></td>
                  <td>{{ p.category || '-' }}</td>
                  <td>₹{{ p.purchasePrice }}</td>
                  <td>₹{{ p.sellingPrice }}</td>
                  <td>{{ p.taxPercent }}%</td>
                  <td><span class="mn-sa-pill">{{ p.stockQty }} {{ p.unit }}</span></td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="mn-rw-empty">No products found.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- SUPPLIERS & PURCHASE ORDERS -->
      @if (activeTab === 'suppliers') {
        <div class="mn-rw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search supplier or PO..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="showForm = !showForm">+ Add Supplier</button>
        </div>
        @if (showForm) {
          <form class="mn-rw-form" (ngSubmit)="createSupplier()">
            <input class="mn-sa-input" [(ngModel)]="supForm.name" name="sname" placeholder="Supplier Name *" required />
            <input class="mn-sa-input" [(ngModel)]="supForm.phone" name="sphone" placeholder="Phone" />
            <input class="mn-sa-input" [(ngModel)]="supForm.gstNumber" name="sgst" placeholder="GST Number" />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Save Supplier</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Supplier</th><th>Phone</th><th>GSTIN</th><th>Status</th></tr></thead>
            <tbody>
              @for (s of pagedRows(suppliers); track s.id) {
                <tr>
                  <td><strong>{{ s.name }}</strong></td>
                  <td>{{ s.phone || '-' }}</td>
                  <td>{{ s.gstNumber || '-' }}</td>
                  <td><span class="mn-sa-pill">{{ s.status }}</span></td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="mn-rw-empty">No suppliers added yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- CUSTOMERS & LOYALTY -->
      @if (activeTab === 'customers') {
        <div class="mn-rw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search customer name or phone..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="showForm = !showForm">+ Add Customer</button>
        </div>
        @if (showForm) {
          <form class="mn-rw-form" (ngSubmit)="createCustomer()">
            <input class="mn-sa-input" [(ngModel)]="custForm.fullName" name="cname" placeholder="Customer Name *" required />
            <input class="mn-sa-input" [(ngModel)]="custForm.phone" name="cphone" placeholder="Phone" />
            <input class="mn-sa-input" [(ngModel)]="custForm.email" name="cemail" placeholder="Email" />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Save Customer</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Name</th><th>Phone</th><th>Loyalty Points</th><th>Credit Balance</th></tr></thead>
            <tbody>
              @for (c of pagedRows(customers); track c.id) {
                <tr>
                  <td><strong>{{ c.fullName }}</strong></td>
                  <td>{{ c.phone || '-' }}</td>
                  <td>{{ c.loyaltyPoints }}</td>
                  <td>₹{{ c.creditBalance }}</td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="mn-rw-empty">No customers registered yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- SALES & RETURNS -->
      @if (activeTab === 'sales') {
        <div class="mn-rw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search invoice number..." />
        </div>
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Invoice #</th><th>Payment</th><th>Total</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
            <tbody>
              @for (s of pagedRows(sales); track s.id) {
                <tr>
                  <td><code>{{ s.invoiceNumber }}</code></td>
                  <td>{{ s.paymentMethod }}</td>
                  <td><strong>₹{{ s.totalAmount }}</strong></td>
                  <td><span class="mn-sa-pill">{{ s.status }}</span></td>
                  <td>{{ s.createdAt | date:'short' }}</td>
                  <td>
                    @if (s.status === 'COMPLETED') {
                      <button class="mn-sa-btn mn-sa-btn-ghost" (click)="returnSale(s.id)">Return</button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="mn-rw-empty">No sales recorded yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      <!-- EXPENSES & CASH REGISTER -->
      @if (activeTab === 'finance') {
        <div class="mn-rw-toolbar">
          <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search expense category..." />
          <button class="mn-sa-btn mn-sa-btn-primary" (click)="showForm = !showForm">+ Log Expense</button>
        </div>
        @if (showForm) {
          <form class="mn-rw-form" (ngSubmit)="createExpense()">
            <input class="mn-sa-input" [(ngModel)]="expForm.category" name="ecat" placeholder="Category (Rent/Electricity/Salary) *" required />
            <input class="mn-sa-input" type="number" [(ngModel)]="expForm.amount" name="eamt" placeholder="Amount *" required />
            <input class="mn-sa-input" [(ngModel)]="expForm.notes" name="enotes" placeholder="Notes" />
            <button class="mn-sa-btn mn-sa-btn-primary" type="submit">Save Expense</button>
          </form>
        }
        <div class="mn-sa-table-wrap">
          <table class="mn-sa-table">
            <thead><tr><th>Category</th><th>Amount</th><th>Date</th><th>Notes</th></tr></thead>
            <tbody>
              @for (e of pagedRows(expenses); track e.id) {
                <tr>
                  <td><strong>{{ e.category }}</strong></td>
                  <td>₹{{ e.amount }}</td>
                  <td>{{ e.expenseDate }}</td>
                  <td>{{ e.notes || '-' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="mn-rw-empty">No expenses logged yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (activeTab !== 'overview' && activeTab !== 'pos' && totalFilteredCount > pageSize) {
        <div class="mn-sa-pagination">
          <button class="mn-sa-btn mn-sa-btn-ghost" (click)="page = page - 1" [disabled]="page <= 1">Prev</button>
          <span>Page {{ page }} of {{ totalPages }}</span>
          <button class="mn-sa-btn mn-sa-btn-ghost" (click)="page = page + 1" [disabled]="page >= totalPages">Next</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .mn-rw-root { display: flex; flex-direction: column; gap: 16px; }
    .mn-rw-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .mn-rw-badge { font-size: 11px; font-weight: 700; letter-spacing: .08em; color: #34d399; }
    .mn-rw-title { margin: 4px 0; font-size: 20px; font-weight: 700; color: #f8fafc; }
    .mn-rw-sub { margin: 0; font-size: 13px; color: #94a3b8; }
    .mn-rw-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
    .mn-rw-tab { padding: 8px 14px; border-radius: 10px; border: 1px solid rgba(148,163,184,.2); background: rgba(15,23,42,.65); color: #cbd5e1; font-size: 13px; cursor: pointer; }
    .mn-rw-tab.active { background: #059669; border-color: #34d399; color: #fff; font-weight: 600; }
    .mn-rw-toolbar { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .mn-rw-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; padding: 14px; border-radius: 12px; background: rgba(15,23,42,.75); border: 1px solid rgba(148,163,184,.2); }
    .mn-rw-pos-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 16px; }
    @media (max-width: 900px) { .mn-rw-pos-grid { grid-template-columns: 1fr; } }
    .mn-rw-panel { padding: 16px; border-radius: 14px; background: rgba(15,23,42,.75); border: 1px solid rgba(148,163,184,.2); display: flex; flex-direction: column; gap: 12px; }
    .mn-rw-panel h3 { margin: 0; font-size: 15px; color: #f8fafc; }
    .mn-rw-prod-list { display: flex; flex-direction: column; gap: 8px; max-height: 360px; overflow-y: auto; }
    .mn-rw-prod-item, .mn-rw-cart-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 10px; border-radius: 10px; background: rgba(30,41,59,.6); }
    .mn-rw-meta { font-size: 12px; color: #94a3b8; }
    .mn-rw-cart-qty { display: flex; align-items: center; gap: 6px; }
    .mn-rw-checkout { display: flex; flex-direction: column; gap: 10px; border-top: 1px solid rgba(148,163,184,.2); padding-top: 12px; }
    .mn-rw-total { font-size: 16px; color: #f8fafc; display: flex; justify-content: space-between; }
    .mn-rw-loading, .mn-rw-empty { padding: 18px; text-align: center; color: #94a3b8; }
    .mn-rw-alert { padding: 10px 14px; border-radius: 10px; font-size: 13px; }
    .mn-rw-alert-err { background: rgba(239,68,68,.15); border: 1px solid rgba(239,68,68,.4); color: #fca5a5; }
    .mn-rw-alert-ok { background: rgba(34,197,94,.15); border: 1px solid rgba(34,197,94,.4); color: #86efac; }
    .mn-sa-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid rgba(148,163,184,.25); background: rgba(15,23,42,.75); color: #e2e8f0; }
    .mn-sa-btn:disabled { opacity: .55; cursor: not-allowed; }
    .mn-sa-btn-primary { background: linear-gradient(135deg, #059669, #0284c7); border-color: #34d399; color: #fff; }
    .mn-sa-btn-ghost { background: rgba(30,41,59,.75); color: #cbd5e1; }
    .mn-sa-pill { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: rgba(52,211,153,.16); color: #34d399; border: 1px solid rgba(52,211,153,.3); }
    .mn-sa-pagination { display: flex; align-items: center; justify-content: flex-end; gap: 10px; color: #94a3b8; font-size: 13px; }
  `],
})
export class RetailWorkspaceComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly auth = inject(AuthService);
  private hasInitialized = false;

  @Input() set initialTab(tab: RetailTab | undefined) {
    if (tab && tab !== this.activeTab) {
      this.activeTab = tab;
      if (this.hasInitialized) {
        this.loadTabData(tab);
      }
    }
  }

  readonly tabs: Array<{ key: RetailTab; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'pos', label: 'POS Billing' },
    { key: 'products', label: 'Products & Inventory' },
    { key: 'suppliers', label: 'Suppliers' },
    { key: 'customers', label: 'Customers & Credit' },
    { key: 'sales', label: 'Sales & Returns' },
    { key: 'finance', label: 'Expenses & Cash' },
  ];

  @Output() tabLabelChange = new EventEmitter<string>();
  @Input() set externalTabLabel(label: string) {
    if (!label) return;
    const match = this.tabs.find((t) => t.label === label);
    if (match && match.key !== this.activeTab) {
      this.selectTab(match.key, false);
    }
  }

  activeTab: RetailTab = 'overview';
  loading = false;
  saving = false;
  showForm = false;
  errorMsg = '';
  successMsg = '';
  searchTerm = '';
  page = 1;
  readonly pageSize = 10;
  totalFilteredCount = 0;

  overview: any = null;
  products: any[] = [];
  suppliers: any[] = [];
  customers: any[] = [];
  sales: any[] = [];
  expenses: any[] = [];

  cart: Array<{ product: any; qty: number }> = [];
  posPaymentMethod: 'CASH' | 'UPI' | 'CARD' | 'CREDIT' = 'CASH';
  posDiscount = 0;

  prodForm = { name: '', sku: '', barcode: '', category: '', purchasePrice: 0, sellingPrice: 100, taxPercent: 5, stockQty: 25 };
  supForm = { name: '', phone: '', gstNumber: '' };
  custForm = { fullName: '', phone: '', email: '' };
  expForm = { category: '', amount: 500, notes: '' };

  get activeTabLabel(): string {
    return this.tabs.find((t) => t.key === this.activeTab)?.label || '';
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalFilteredCount / this.pageSize));
  }

  ngOnInit(): void {
    this.hasInitialized = true;
    this.loadTabData(this.activeTab);
  }

  selectTab(tab: RetailTab, emit = true): void {
    this.activeTab = tab;
    this.showForm = false;
    this.errorMsg = '';
    this.successMsg = '';
    this.searchTerm = '';
    this.page = 1;
    if (emit) {
      const label = this.tabs.find((t) => t.key === tab)?.label;
      if (label) this.tabLabelChange.emit(label);
    }
    this.loadTabData(tab);
  }

  reloadActive(): void {
    this.loadTabData(this.activeTab);
  }

  resetPage(): void {
    this.page = 1;
  }

  filteredProducts(): any[] {
    const q = this.searchTerm.trim().toLowerCase();
    if (!q) return this.products;
    return this.products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.barcode?.toLowerCase().includes(q),
    );
  }

  pagedRows(rows: any[]): any[] {
    const q = this.searchTerm.trim().toLowerCase();
    const filtered = q ? rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q)) : rows;
    this.totalFilteredCount = filtered.length;
    const start = (this.page - 1) * this.pageSize;
    return filtered.slice(start, start + this.pageSize);
  }

  loadTabData(tab: RetailTab): void {
    this.loading = true;
    this.errorMsg = '';
    const done = () => {
      this.loading = false;
      this.cdr.markForCheck();
    };
    const fail = (err: any) => {
      this.errorMsg = err?.error?.message || 'Failed to load retail data.';
      this.loading = false;
      this.cdr.markForCheck();
    };

    switch (tab) {
      case 'overview':
        this.http.get(API_ENDPOINTS.retail.overview).subscribe({ next: (d) => { this.overview = d; done(); }, error: fail });
        break;
      case 'pos':
      case 'products':
        this.http.get<any[]>(API_ENDPOINTS.retail.products).subscribe({ next: (d) => { this.products = d; done(); }, error: fail });
        break;
      case 'suppliers':
        this.http.get<any[]>(API_ENDPOINTS.retail.suppliers).subscribe({ next: (d) => { this.suppliers = d; done(); }, error: fail });
        break;
      case 'customers':
        this.http.get<any[]>(API_ENDPOINTS.retail.customers).subscribe({ next: (d) => { this.customers = d; done(); }, error: fail });
        break;
      case 'sales':
        this.http.get<any[]>(API_ENDPOINTS.retail.sales).subscribe({ next: (d) => { this.sales = d; done(); }, error: fail });
        break;
      case 'finance':
        this.http.get<any[]>(API_ENDPOINTS.retail.expenses).subscribe({ next: (d) => { this.expenses = d; done(); }, error: fail });
        break;
    }
  }

  addToCart(p: any): void {
    const existing = this.cart.find((c) => c.product.id === p.id);
    if (existing) {
      if (existing.qty < p.stockQty) existing.qty += 1;
    } else {
      this.cart.push({ product: p, qty: 1 });
    }
  }

  updateCartQty(productId: string, delta: number): void {
    const idx = this.cart.findIndex((c) => c.product.id === productId);
    if (idx === -1) return;
    const next = this.cart[idx].qty + delta;
    if (next <= 0) {
      this.cart.splice(idx, 1);
    } else if (next <= this.cart[idx].product.stockQty) {
      this.cart[idx].qty = next;
    }
  }

  cartTotal(): number {
    const sub = this.cart.reduce((sum, c) => {
      const line = c.qty * Number(c.product.sellingPrice || 0);
      const tax = (line * Number(c.product.taxPercent || 0)) / 100;
      return sum + line + tax;
    }, 0);
    return Math.max(0, sub - Number(this.posDiscount || 0));
  }

  completePosSale(): void {
    this.saving = true;
    this.errorMsg = '';
    const payload = {
      paymentMethod: this.posPaymentMethod,
      discountAmount: Number(this.posDiscount || 0),
      items: this.cart.map((c) => ({ productId: c.product.id, quantity: c.qty })),
    };
    this.http
      .post(API_ENDPOINTS.retail.posSale, payload)
      .pipe(
        finalize(() => {
          this.saving = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (sale: any) => {
          this.cart = [];
          this.posDiscount = 0;
          this.successMsg = `Invoice ${sale.invoiceNumber} completed (₹${sale.totalAmount}).`;
          this.loadTabData('pos');
        },
        error: (err) => {
          this.errorMsg = err?.error?.message || 'POS checkout failed.';
          this.cdr.markForCheck();
        },
      });
  }

  returnSale(id: string): void {
    this.http.patch(API_ENDPOINTS.retail.saleReturn(id), {}).subscribe({
      next: () => {
        this.successMsg = 'Sale returned and stock restored.';
        this.loadTabData('sales');
      },
      error: (err) => (this.errorMsg = err?.error?.message || 'Return failed.'),
    });
  }

  private submitPost(url: string, body: any, tab: RetailTab): void {
    this.saving = true;
    this.errorMsg = '';
    this.http.post(url, body).subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.successMsg = 'Saved successfully.';
        this.loadTabData(tab);
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err?.error?.message || 'Failed to save record.';
      },
    });
  }

  createProduct(): void {
    this.submitPost(API_ENDPOINTS.retail.products, this.prodForm, 'products');
  }
  createSupplier(): void {
    this.submitPost(API_ENDPOINTS.retail.suppliers, this.supForm, 'suppliers');
  }
  createCustomer(): void {
    this.submitPost(API_ENDPOINTS.retail.customers, this.custForm, 'customers');
  }
  createExpense(): void {
    this.submitPost(API_ENDPOINTS.retail.expenses, this.expForm, 'finance');
  }
}
