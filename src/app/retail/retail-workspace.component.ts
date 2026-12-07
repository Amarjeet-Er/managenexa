import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
    <div class="mn-sa-workspace">
      @if (errorMsg) {
        <div class="mn-sa-toast is-danger">{{ errorMsg }}</div>
      }
      @if (successMsg) {
        <div class="mn-sa-toast is-success">{{ successMsg }}</div>
      }

      <!-- OVERVIEW: Clean KPI Cards only (matching Hospital) -->
      @if (activeTab === 'overview') {
        <div class="mn-sa-kpi-grid">
          <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="navigateSection('products')">
            <span>Active Products / SKUs</span>
            <strong>{{ overview?.productsCount ?? 0 }}</strong>
            <small class="is-blue">Inventory catalogue</small>
          </div>
          <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="navigateSection('products')">
            <span>Low Stock Alerts</span>
            <strong>{{ overview?.lowStockCount ?? 0 }}</strong>
            <small class="is-orange">Needs reorder</small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo" style="cursor: pointer;" (click)="navigateSection('sales')">
            <span>Total Sales Invoices</span>
            <strong>{{ overview?.totalSalesCount ?? 0 }}</strong>
            <small class="is-blue">POS &amp; counter bills</small>
          </div>
          <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="navigateSection('sales')">
            <span>Gross Revenue</span>
            <strong>₹{{ (overview?.totalSalesAmount ?? 0) | number:'1.0-2' }}</strong>
            <small class="is-green">Total sales value</small>
          </div>
          <div class="mn-sa-kpi is-accent-amber" style="cursor: pointer;" (click)="navigateSection('finance')">
            <span>Total Expenses</span>
            <strong>₹{{ (overview?.totalExpenses ?? 0) | number:'1.0-2' }}</strong>
            <small class="is-orange">Operating costs</small>
          </div>
          <div class="mn-sa-kpi is-accent-emerald" style="cursor: pointer;" (click)="navigateSection('finance')">
            <span>Net Profit</span>
            <strong>₹{{ ((overview?.totalSalesAmount ?? 0) - (overview?.totalExpenses ?? 0)) | number:'1.0-2' }}</strong>
            <small class="is-green">Revenue minus expenses</small>
          </div>
          <div class="mn-sa-kpi is-accent-blue" style="cursor: pointer;" (click)="navigateSection('customers')">
            <span>Registered Customers</span>
            <strong>{{ overview?.customersCount ?? 0 }}</strong>
            <small class="is-blue">Loyalty &amp; credit accounts</small>
          </div>
          <div class="mn-sa-kpi is-accent-indigo">
            <span>Open Cash Registers</span>
            <strong>{{ overview?.openCashSessions ?? 0 }}</strong>
            <small class="is-blue">Active POS counters</small>
          </div>
        </div>
      }

      <!-- POS FAST BILLING (Admin & Staff only) -->
      @if (activeTab === 'pos') {
        @if (isOwner()) {
          <div class="mn-sa-card">
            <div class="mn-sa-card-head">
              <div>
                <h3>POS Billing (Read-Only Owner View)</h3>
                <p>Owners monitor sales, inventory, and finance reports. Operational POS billing is handled by Admin, Manager, Cashier, or Sales Executive.</p>
              </div>
              <button type="button" class="mn-sa-save-btn" (click)="selectTab('sales')">View Sales &amp; Invoices</button>
            </div>
          </div>
        } @else {
          <div class="mn-rw-pos-grid">
            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div><span class="mn-sa-cat-badge">STEP 1</span><h3>Select Products</h3><p>Search by name, SKU, barcode, or filter by category.</p></div>
              </div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <input class="mn-sa-input" style="flex: 1;" [(ngModel)]="searchTerm" placeholder="Scan barcode or search product..." />
                <select class="mn-sa-input" style="width: 170px;" [(ngModel)]="selectedCategory">
                  <option value="">All Categories</option>
                  @for (cat of categoriesList(); track cat) {
                    <option [value]="cat">{{ cat }}</option>
                  }
                </select>
              </div>
              <div class="mn-rw-prod-list">
                @for (p of filteredProducts(); track p.id) {
                  <div class="mn-rw-prod-item">
                    <div>
                      <strong>{{ p.name }}</strong>
                      <div class="mn-rw-meta">SKU: {{ p.sku }} &bull; {{ p.category || 'General' }} &bull; Stock: {{ p.stockQty }} {{ p.unit }} &bull; ₹{{ p.sellingPrice }}</div>
                    </div>
                    <button type="button" class="mn-sa-save-btn" (click)="addToCart(p)" [disabled]="p.stockQty <= 0">+ Add</button>
                  </div>
                } @empty {
                  <div class="mn-hw-empty">No products available. Add products in Products &amp; Inventory first.</div>
                }
              </div>
            </div>

            <div class="mn-sa-card">
              <div class="mn-sa-card-head">
                <div><span class="mn-sa-cat-badge">STEP 2</span><h3>POS Cart &amp; Final Billing</h3><p>Select customer, payment mode, and generate Billing Number.</p></div>
              </div>
              @for (c of cart; track c.product.id) {
                <div class="mn-rw-cart-row">
                  <span>{{ c.product.name }} (₹{{ c.product.sellingPrice }})</span>
                  <div class="mn-rw-cart-qty">
                    <button type="button" class="mn-sa-btn-view" (click)="updateCartQty(c.product.id, -1)">-</button>
                    <span>{{ c.qty }}</span>
                    <button type="button" class="mn-sa-btn-view" (click)="updateCartQty(c.product.id, 1)">+</button>
                  </div>
                  <strong>₹{{ (c.qty * c.product.sellingPrice) | number:'1.0-2' }}</strong>
                </div>
              } @empty {
                <div class="mn-hw-empty">Cart is empty. Click + Add on products to bill.</div>
              }

              <div class="mn-rw-checkout">
                <select class="mn-sa-input" [(ngModel)]="posCustomerId" name="posCust">
                  <option value="">Walk-in Customer</option>
                  @for (c of customers; track c.id) {
                    <option [value]="c.id">{{ c.name }} ({{ c.phone }})</option>
                  }
                </select>
                <select class="mn-sa-input" [(ngModel)]="posPaymentMethod" name="posPay">
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="CARD">Card</option>
                  <option value="CREDIT">Customer Credit</option>
                </select>
                <input class="mn-sa-input" type="number" min="0" [(ngModel)]="posDiscount" name="posDisc" placeholder="Discount ₹" />
                <div class="mn-rw-total">Grand Total (incl. tax): <strong>₹{{ cartTotal() | number:'1.0-2' }}</strong></div>
                <button type="button" class="mn-sa-save-btn" (click)="completePosSale()" [disabled]="!cart.length || saving">
                  {{ saving ? 'Generating Bill...' : 'Complete Sale & Generate Billing No.' }}
                </button>
              </div>
            </div>
          </div>
        }
      }

      <!-- PRODUCTS & CATEGORIES -->
      @if (activeTab === 'products') {
        <div class="mn-sa-card" style="margin-bottom: 16px;">
          <div class="mn-sa-card-head">
            <div><h3>Categories ({{ categories.length }})</h3><p>Add your store categories first, then assign them to products.</p></div>
            @if (!isOwner()) {
              <button type="button" class="mn-sa-save-btn" (click)="openCategoryModal()">+ Add Category</button>
            }
          </div>
          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead>
                <tr>
                  <th>Category Name</th><th>Description</th><th>Products</th>
                  @if (!isOwner()) { <th>Action</th> }
                </tr>
              </thead>
              <tbody>
                @for (c of categories; track c.id) {
                  <tr>
                    <td><strong>{{ c.name }}</strong></td>
                    <td>{{ c.description || '—' }}</td>
                    <td><span class="mn-sa-cat-badge">{{ categoryProductCount(c.name) }}</span></td>
                    @if (!isOwner()) {
                      <td><button type="button" class="mn-sa-btn-suspend" (click)="deleteCategory(c)">Delete</button></td>
                    }
                  </tr>
                } @empty {
                  <tr><td [attr.colspan]="isOwner() ? 3 : 4" class="mn-hw-empty">No categories added yet. Click "+ Add Category" to create one.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div><h3>Products &amp; Inventory ({{ products.length }})</h3><p>Manage inventory SKUs, pricing &amp; stock.</p></div>
            <div class="mn-sa-filter-row" style="display:flex;gap:8px;flex-wrap:wrap;">
              <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search SKU, barcode, product..." />
              <select class="mn-sa-input" [(ngModel)]="selectedCategory" (ngModelChange)="resetPage()">
                <option value="">All Categories</option>
                @for (cat of categoriesList(); track cat) {
                  <option [value]="cat">{{ cat }}</option>
                }
              </select>
              @if (!isOwner()) {
                <button type="button" class="mn-sa-save-btn" (click)="openProductModal()">+ Add Product</button>
              }
            </div>
          </div>

          @if (showCategoryModal && !isOwner()) {
            <div class="mn-hw-modal-backdrop" (click)="showCategoryModal = false">
              <div class="mn-hw-modal-card" style="width:min(460px, 100%);" (click)="$event.stopPropagation()">
                <div class="mn-hw-receipt-head">
                  <div>
                    <span class="mn-sa-cat-badge">STEP 1 &bull; CATEGORY</span>
                    <h3>Add Product Category</h3>
                  </div>
                  <button type="button" class="mn-sa-btn-view" (click)="showCategoryModal = false">Close</button>
                </div>
                <form class="mn-hw-form mn-hw-form-modal" (ngSubmit)="saveCategory()">
                  <div class="mn-hw-field" style="grid-column: 1 / -1;">
                    <label>Category Name *</label>
                    <input class="mn-sa-input" [(ngModel)]="catForm.name" name="catName" placeholder="Enter category name *" required />
                  </div>
                  <div class="mn-hw-field" style="grid-column: 1 / -1;">
                    <label>Description</label>
                    <input class="mn-sa-input" [(ngModel)]="catForm.description" name="catDesc" placeholder="Optional description" />
                  </div>
                  <div class="mn-hw-form-actions">
                    <button type="button" class="mn-sa-btn-view" (click)="showCategoryModal = false">Cancel</button>
                    <button class="mn-sa-save-btn" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save Category' }}</button>
                  </div>
                </form>
              </div>
            </div>
          }

          @if (showForm && !isOwner()) {
            <div class="mn-hw-modal-backdrop" (click)="cancelEdit()">
              <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
                <div class="mn-hw-receipt-head">
                  <div>
                    <span class="mn-sa-cat-badge">INVENTORY &amp; CATEGORY</span>
                    <h3>{{ editingId ? 'Edit Product' : 'Add New Product' }}</h3>
                  </div>
                  <button type="button" class="mn-sa-btn-view" (click)="cancelEdit()">Close</button>
                </div>
                <form class="mn-hw-form mn-hw-form-modal" (ngSubmit)="saveProduct()">
                  <div class="mn-hw-field">
                    <label>Product Name *</label>
                    <input class="mn-sa-input" [(ngModel)]="prodForm.name" name="pname" placeholder="e.g. Wireless Mouse" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Category *</label>
                    <select class="mn-sa-input" [(ngModel)]="prodForm.category" name="prodCategory" required>
                      <option value="">{{ allCategoryOptions().length ? 'Select Category *' : 'No categories yet — add category first' }}</option>
                      @for (cat of allCategoryOptions(); track cat) {
                        <option [value]="cat">{{ cat }}</option>
                      }
                    </select>
                  </div>
                  <div class="mn-hw-field">
                    <label>SKU Code *</label>
                    <input class="mn-sa-input" [(ngModel)]="prodForm.sku" name="sku" placeholder="e.g. SKU-1001" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Barcode</label>
                    <input class="mn-sa-input" [(ngModel)]="prodForm.barcode" name="barcode" placeholder="Optional barcode" />
                  </div>
                  <div class="mn-hw-field">
                    <label>Cost Price (₹)</label>
                    <input class="mn-sa-input" type="number" [(ngModel)]="prodForm.purchasePrice" name="pprice" min="0" />
                  </div>
                  <div class="mn-hw-field">
                    <label>MRP (₹) *</label>
                    <input class="mn-sa-input" type="number" [(ngModel)]="prodForm.mrp" name="mrp" min="0" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Selling Price (₹) *</label>
                    <input class="mn-sa-input" type="number" [(ngModel)]="prodForm.sellingPrice" name="sprice" min="0" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>GST / Tax (%)</label>
                    <input class="mn-sa-input" type="number" [(ngModel)]="prodForm.taxPercent" name="tax" min="0" />
                  </div>
                  <div class="mn-hw-field">
                    <label>Stock Quantity *</label>
                    <input class="mn-sa-input" type="number" [(ngModel)]="prodForm.stockQty" name="qty" min="0" required />
                  </div>
                  <div class="mn-hw-form-actions">
                    <button type="button" class="mn-sa-btn-view" (click)="cancelEdit()">Cancel</button>
                    <button class="mn-sa-save-btn" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : (editingId ? 'Update Product' : 'Save Product') }}</button>
                  </div>
                </form>
              </div>
            </div>
          }

          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead>
                <tr>
                  <th>SKU</th><th>Product</th><th>Category</th><th>Cost</th><th>Selling</th><th>Tax %</th><th>Stock</th>
                  @if (!isOwner()) { <th>Actions</th> }
                </tr>
              </thead>
              <tbody>
                @for (p of pagedRows(filteredProducts()); track p.id) {
                  <tr>
                    <td><code>{{ p.sku }}</code></td>
                    <td><strong>{{ p.name }}</strong></td>
                    <td><span class="mn-sa-cat-badge">{{ p.category || 'General' }}</span></td>
                    <td>₹{{ p.purchasePrice }}</td>
                    <td>₹{{ p.sellingPrice }}</td>
                    <td>{{ p.taxPercent }}%</td>
                    <td><span class="mn-sa-status is-active">{{ p.stockQty }} {{ p.unit }}</span></td>
                    @if (!isOwner()) {
                      <td style="white-space:nowrap;">
                        <button type="button" class="mn-sa-btn-view" (click)="editProduct(p)">Edit</button>
                        <button type="button" class="mn-sa-btn-view" (click)="adjustProductStock(p)">+ Stock</button>
                        <button type="button" class="mn-sa-btn-suspend" (click)="deleteProduct(p)">Delete</button>
                      </td>
                    }
                  </tr>
                } @empty {
                  <tr><td [attr.colspan]="isOwner() ? 7 : 8" class="mn-hw-empty">No products found.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- SUPPLIERS -->
      @if (activeTab === 'suppliers') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div><h3>Suppliers ({{ suppliers.length }})</h3><p>Manage vendor contacts and GST details.</p></div>
            <div class="mn-sa-filter-row" style="display:flex;gap:8px;flex-wrap:wrap;">
              <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search supplier..." />
              @if (!isOwner()) {
                <button type="button" class="mn-sa-save-btn" (click)="openSupplierModal()">+ Add Supplier</button>
              }
            </div>
          </div>

          @if (showForm && !isOwner()) {
            <div class="mn-hw-modal-backdrop" (click)="cancelEdit()">
              <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
                <div class="mn-hw-receipt-head">
                  <div>
                    <span class="mn-sa-cat-badge">VENDOR DIRECTORY</span>
                    <h3>{{ editingId ? 'Edit Supplier' : 'Add New Supplier' }}</h3>
                  </div>
                  <button type="button" class="mn-sa-btn-view" (click)="cancelEdit()">Close</button>
                </div>
                <form class="mn-hw-form mn-hw-form-modal" (ngSubmit)="saveSupplier()">
                  <div class="mn-hw-field">
                    <label>Supplier Name *</label>
                    <input class="mn-sa-input" [(ngModel)]="supForm.name" name="sname" placeholder="e.g. Metro Traders" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Phone Number *</label>
                    <input class="mn-sa-input" [(ngModel)]="supForm.phone" name="sphone" placeholder="10-digit mobile" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Email</label>
                    <input class="mn-sa-input" [(ngModel)]="supForm.email" name="semail" placeholder="vendor@company.com" />
                  </div>
                  <div class="mn-hw-field">
                    <label>GST Number</label>
                    <input class="mn-sa-input" [(ngModel)]="supForm.gstNumber" name="sgst" placeholder="GSTIN (optional)" />
                  </div>
                  <div class="mn-hw-form-actions">
                    <button type="button" class="mn-sa-btn-view" (click)="cancelEdit()">Cancel</button>
                    <button class="mn-sa-save-btn" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : (editingId ? 'Update Supplier' : 'Save Supplier') }}</button>
                  </div>
                </form>
              </div>
            </div>
          }

          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead>
                <tr>
                  <th>Supplier</th><th>Phone</th><th>Email</th><th>GSTIN</th><th>Status</th>
                  @if (!isOwner()) { <th>Actions</th> }
                </tr>
              </thead>
              <tbody>
                @for (s of pagedRows(suppliers); track s.id) {
                  <tr>
                    <td><strong>{{ s.name }}</strong></td>
                    <td>{{ s.phone || '-' }}</td>
                    <td>{{ s.email || '-' }}</td>
                    <td>{{ s.gstNumber || '-' }}</td>
                    <td><span class="mn-sa-status is-active">{{ s.status }}</span></td>
                    @if (!isOwner()) {
                      <td style="white-space:nowrap;">
                        <button type="button" class="mn-sa-btn-view" (click)="editSupplier(s)">Edit</button>
                        <button type="button" class="mn-sa-btn-suspend" (click)="deleteSupplier(s)">Delete</button>
                      </td>
                    }
                  </tr>
                } @empty {
                  <tr><td [attr.colspan]="isOwner() ? 5 : 6" class="mn-hw-empty">No suppliers added yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- CUSTOMERS -->
      @if (activeTab === 'customers') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div><h3>Customers &amp; Loyalty ({{ customers.length }})</h3><p>Customer directory, loyalty points &amp; credit accounts.</p></div>
            <div class="mn-sa-filter-row" style="display:flex;gap:8px;flex-wrap:wrap;">
              <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search customer..." />
              @if (!isOwner()) {
                <button type="button" class="mn-sa-save-btn" (click)="openCustomerModal()">+ Add Customer</button>
              }
            </div>
          </div>

          @if (showForm && !isOwner()) {
            <div class="mn-hw-modal-backdrop" (click)="cancelEdit()">
              <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
                <div class="mn-hw-receipt-head">
                  <div>
                    <span class="mn-sa-cat-badge">CUSTOMER DIRECTORY</span>
                    <h3>{{ editingId ? 'Edit Customer' : 'Add New Customer' }}</h3>
                  </div>
                  <button type="button" class="mn-sa-btn-view" (click)="cancelEdit()">Close</button>
                </div>
                <form class="mn-hw-form mn-hw-form-modal" (ngSubmit)="saveCustomer()">
                  <div class="mn-hw-field">
                    <label>Customer Name *</label>
                    <input class="mn-sa-input" [(ngModel)]="custForm.name" name="cname" placeholder="Full Name" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Phone Number *</label>
                    <input class="mn-sa-input" [(ngModel)]="custForm.phone" name="cphone" placeholder="10-digit mobile" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Email</label>
                    <input class="mn-sa-input" [(ngModel)]="custForm.email" name="cemail" placeholder="customer@email.com" />
                  </div>
                  <div class="mn-hw-field">
                    <label>Customer Group</label>
                    <select class="mn-sa-input" [(ngModel)]="custForm.customerGroup" name="cgroup">
                      <option value="RETAIL">Retail</option>
                      <option value="WHOLESALE">Wholesale</option>
                      <option value="VIP">VIP</option>
                    </select>
                  </div>
                  <div class="mn-hw-form-actions">
                    <button type="button" class="mn-sa-btn-view" (click)="cancelEdit()">Cancel</button>
                    <button class="mn-sa-save-btn" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : (editingId ? 'Update Customer' : 'Save Customer') }}</button>
                  </div>
                </form>
              </div>
            </div>
          }

          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead>
                <tr>
                  <th>Name</th><th>Phone</th><th>Group</th><th>Loyalty Points</th><th>Credit Balance</th>
                  @if (!isOwner()) { <th>Actions</th> }
                </tr>
              </thead>
              <tbody>
                @for (c of pagedRows(customers); track c.id) {
                  <tr>
                    <td><strong>{{ c.name }}</strong></td>
                    <td>{{ c.phone || '-' }}</td>
                    <td><span class="mn-sa-cat-badge">{{ c.customerGroup || 'RETAIL' }}</span></td>
                    <td>{{ c.loyaltyPoints }}</td>
                    <td>₹{{ c.creditBalance }}</td>
                    @if (!isOwner()) {
                      <td style="white-space:nowrap;">
                        <button type="button" class="mn-sa-btn-view" (click)="editCustomer(c)">Edit</button>
                        <button type="button" class="mn-sa-btn-suspend" (click)="deleteCustomer(c)">Delete</button>
                      </td>
                    }
                  </tr>
                } @empty {
                  <tr><td [attr.colspan]="isOwner() ? 5 : 6" class="mn-hw-empty">No customers registered yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- SALES & BILLING RECEIPTS -->
      @if (activeTab === 'sales') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div><h3>Sales Invoices &amp; Returns ({{ sales.length }})</h3><p>All generated Billing Numbers and POS transactions.</p></div>
            <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search Billing / Invoice #..." />
          </div>
          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead><tr><th>Billing / Invoice #</th><th>Customer</th><th>Payment</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                @for (s of pagedRows(sales); track s.id) {
                  <tr>
                    <td><code>{{ s.invoiceNumber }}</code></td>
                    <td>{{ s.customer?.name || 'Walk-in' }}</td>
                    <td>{{ s.paymentMethod }}</td>
                    <td><strong>₹{{ s.totalAmount }}</strong></td>
                    <td><span class="mn-sa-status" [class.is-active]="s.status === 'COMPLETED'">{{ s.status }}</span></td>
                    <td style="white-space:nowrap;">
                      <button type="button" class="mn-sa-btn-view" (click)="openBillReceipt(s)">View Bill</button>
                      @if (!isOwner() && s.status === 'COMPLETED') {
                        <button type="button" class="mn-sa-btn-suspend" (click)="returnSale(s.id)">Return</button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="mn-hw-empty">No sales recorded yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- EXPENSES & CASH -->
      @if (activeTab === 'finance') {
        <div class="mn-sa-card">
          <div class="mn-sa-card-head">
            <div><h3>Store Expenses ({{ expenses.length }})</h3><p>Track operational expenses &amp; cash payouts.</p></div>
            <div class="mn-sa-filter-row" style="display:flex;gap:8px;flex-wrap:wrap;">
              <input class="mn-sa-input" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search expense..." />
              @if (!isOwner()) {
                <button type="button" class="mn-sa-save-btn" (click)="openExpenseModal()">+ Record Expense</button>
              }
            </div>
          </div>

          @if (showForm && !isOwner()) {
            <div class="mn-hw-modal-backdrop" (click)="cancelEdit()">
              <div class="mn-hw-modal-card" (click)="$event.stopPropagation()">
                <div class="mn-hw-receipt-head">
                  <div>
                    <span class="mn-sa-cat-badge">STORE LEDGER</span>
                    <h3>Record Store Expense</h3>
                  </div>
                  <button type="button" class="mn-sa-btn-view" (click)="cancelEdit()">Close</button>
                </div>
                <form class="mn-hw-form mn-hw-form-modal" (ngSubmit)="createExpense()">
                  <div class="mn-hw-field">
                    <label>Expense Title *</label>
                    <input class="mn-sa-input" [(ngModel)]="expForm.title" name="etitle" placeholder="e.g. Shop Electricity Bill" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Category</label>
                    <input class="mn-sa-input" [(ngModel)]="expForm.category" name="ecat" placeholder="Rent, Utilities, Staff..." />
                  </div>
                  <div class="mn-hw-field">
                    <label>Amount (₹) *</label>
                    <input class="mn-sa-input" type="number" [(ngModel)]="expForm.amount" name="eamt" min="1" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Expense Date</label>
                    <input class="mn-sa-input" type="date" [(ngModel)]="expForm.expenseDate" name="edate" required />
                  </div>
                  <div class="mn-hw-field">
                    <label>Payment Mode</label>
                    <select class="mn-sa-input" [(ngModel)]="expForm.paymentMethod" name="epay">
                      <option value="CASH">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="CARD">Card</option>
                      <option value="BANK">Bank</option>
                    </select>
                  </div>
                  <div class="mn-hw-field">
                    <label>Notes</label>
                    <input class="mn-sa-input" [(ngModel)]="expForm.notes" name="enote" placeholder="Optional remarks" />
                  </div>
                  <div class="mn-hw-form-actions">
                    <button type="button" class="mn-sa-btn-view" (click)="cancelEdit()">Cancel</button>
                    <button class="mn-sa-save-btn" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save Expense' }}</button>
                  </div>
                </form>
              </div>
            </div>
          }

          <div class="mn-sa-table-wrap">
            <table class="mn-sa-table">
              <thead>
                <tr>
                  <th>Title</th><th>Category</th><th>Amount</th><th>Method</th><th>Date</th><th>Notes</th>
                  @if (!isOwner()) { <th>Action</th> }
                </tr>
              </thead>
              <tbody>
                @for (e of pagedRows(expenses); track e.id) {
                  <tr>
                    <td><strong>{{ e.title }}</strong></td>
                    <td><span class="mn-sa-cat-badge">{{ e.category }}</span></td>
                    <td>₹{{ e.amount }}</td>
                    <td>{{ e.paymentMethod }}</td>
                    <td>{{ e.expenseDate }}</td>
                    <td>{{ e.notes || '-' }}</td>
                    @if (!isOwner()) {
                      <td><button type="button" class="mn-sa-btn-suspend" (click)="deleteExpense(e)">Delete</button></td>
                    }
                  </tr>
                } @empty {
                  <tr><td [attr.colspan]="isOwner() ? 6 : 7" class="mn-hw-empty">No expenses recorded yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      @if (totalFilteredCount > pageSize && activeTab !== 'overview' && activeTab !== 'pos') {
        <div class="mn-sa-pagination">
          <button type="button" class="mn-sa-btn-view" (click)="page = page - 1" [disabled]="page <= 1">Prev</button>
          <span>Page {{ page }} of {{ totalPages }}</span>
          <button type="button" class="mn-sa-btn-view" (click)="page = page + 1" [disabled]="page >= totalPages">Next</button>
        </div>
      }

      <!-- OFFICIAL RETAIL BILL RECEIPT MODAL -->
      @if (activeBillReceipt) {
        <div class="mn-hw-modal-backdrop" (click)="activeBillReceipt = null">
          <div class="mn-hw-receipt-card" (click)="$event.stopPropagation()">
            <div class="mn-hw-receipt-head">
              <div>
                <span class="mn-sa-cat-badge">OFFICIAL RETAIL INVOICE</span>
                <h3>{{ auth.currentUser()?.organizationName || 'ManageZio Retail' }}</h3>
              </div>
              <button type="button" class="mn-sa-btn-view" (click)="activeBillReceipt = null">Close</button>
            </div>

            <div class="mn-hw-receipt-grid">
              <div><small>Billing / Invoice Number</small><strong>{{ activeBillReceipt.invoiceNumber }}</strong></div>
              <div><small>Date &amp; Time</small><strong>{{ activeBillReceipt.createdAt | date:'medium' }}</strong></div>
              <div><small>Customer</small><strong>{{ activeBillReceipt.customer?.name || 'Walk-in Customer' }}</strong></div>
              <div><small>Payment Mode</small><strong>{{ activeBillReceipt.paymentMethod }} ({{ activeBillReceipt.status }})</strong></div>
              <div><small>Subtotal / Tax</small><strong>₹{{ activeBillReceipt.subtotal }} + ₹{{ activeBillReceipt.taxAmount }}</strong></div>
              <div><small>Grand Total</small><strong>₹{{ activeBillReceipt.totalAmount }}</strong></div>
            </div>

            @if (activeBillReceipt.items?.length) {
              <div class="mn-sa-table-wrap">
                <table class="mn-sa-table">
                  <thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead>
                  <tbody>
                    @for (it of activeBillReceipt.items; track $index) {
                      <tr>
                        <td>{{ it.name }}</td>
                        <td>{{ it.quantity }}</td>
                        <td>₹{{ it.unitPrice }}</td>
                        <td>₹{{ it.lineTotal }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }

            <div class="mn-hw-receipt-actions">
              <button type="button" class="mn-sa-save-btn" (click)="printReceipt()">Print / Save PDF</button>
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
    .mn-hw-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; padding: 14px; margin-bottom: 16px; border-radius: 12px; background: var(--mn-surface-muted, #f8fafc); border: var(--mn-border, 1px solid #e2e8f0); }
    .mn-hw-form-modal { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; padding: 16px; margin-bottom: 0; }
    .mn-hw-field { display: flex; flex-direction: column; gap: 5px; }
    .mn-hw-field label { font-size: 11.5px; font-weight: 700; color: var(--mn-text-muted, #475569); }
    .mn-hw-form-actions { grid-column: 1 / -1; display: flex; justify-content: flex-end; align-items: center; gap: 10px; flex-wrap: wrap; padding-top: 6px; border-top: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-hw-modal-card { width: min(720px, 100%); max-height: 90vh; overflow-y: auto; background: var(--mn-surface, #ffffff); border: var(--mn-border, 1px solid #cbd5e1); border-radius: 16px; padding: 22px; color: var(--mn-text-body, #0f172a); display: flex; flex-direction: column; gap: 16px; box-shadow: 0 24px 60px rgba(15,23,42,.25); }
    .mn-hw-empty { padding: 24px; text-align: center; color: var(--mn-text-muted, #64748b); font-size: 13px; }
    .mn-rw-pos-grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: 16px; }
    @media (max-width: 920px) { .mn-rw-pos-grid { grid-template-columns: 1fr; } }
    .mn-rw-prod-list { display: flex; flex-direction: column; gap: 8px; max-height: 400px; overflow-y: auto; margin-top: 8px; }
    .mn-rw-prod-item { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: var(--mn-surface-muted, #f8fafc); border: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-rw-meta { font-size: 11.5px; color: var(--mn-text-muted, #64748b); margin-top: 2px; }
    .mn-rw-cart-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--mn-border-color, #e2e8f0); font-size: 13px; }
    .mn-rw-cart-qty { display: flex; align-items: center; gap: 8px; }
    .mn-rw-checkout { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--mn-border-color, #e2e8f0); }
    .mn-rw-total { font-size: 15px; color: var(--mn-text-heading, #0f172a); text-align: right; }
    .mn-hw-modal-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,.58); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1200; }
    .mn-hw-receipt-card { width: min(560px, 100%); max-height: 90vh; overflow-y: auto; background: var(--mn-surface, #ffffff); border: var(--mn-border, 1px solid #cbd5e1); border-radius: 16px; padding: 22px; color: var(--mn-text-body, #0f172a); display: flex; flex-direction: column; gap: 16px; box-shadow: 0 24px 60px rgba(15,23,42,.25); }
    .mn-hw-receipt-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .mn-hw-receipt-head h3 { margin: 4px 0 0; font-size: 18px; color: var(--mn-text-heading, #0f172a); }
    .mn-hw-receipt-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 14px; border-radius: 12px; background: var(--mn-surface-muted, #f8fafc); border: var(--mn-border, 1px solid #e2e8f0); }
    .mn-hw-receipt-grid small { display: block; font-size: 11px; color: var(--mn-text-muted, #64748b); }
    .mn-hw-receipt-grid strong { font-size: 13.5px; color: var(--mn-text-heading, #0f172a); }
    .mn-hw-receipt-actions { display: flex; justify-content: flex-end; gap: 8px; }
  `],
})
export class RetailWorkspaceComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly auth = inject(AuthService);
  private hasInitialized = false;

  readonly tabs: Array<{ key: RetailTab; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'pos', label: 'POS Billing' },
    { key: 'products', label: 'Products & Inventory' },
    { key: 'suppliers', label: 'Suppliers' },
    { key: 'customers', label: 'Customers & Credit' },
    { key: 'sales', label: 'Sales & Returns' },
    { key: 'finance', label: 'Expenses & Cash' },
  ];

  @Input() set initialTab(tab: RetailTab | undefined) {
    if (tab && tab !== this.activeTab) {
      this.activeTab = tab;
      if (this.hasInitialized) {
        this.loadTabData(tab);
      }
    }
  }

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
  editingId: string | null = null;
  errorMsg = '';
  successMsg = '';
  searchTerm = '';
  selectedCategory = '';
  page = 1;
  readonly pageSize = 10;
  totalFilteredCount = 0;

  overview: any = null;
  categories: Array<{ id: string; name: string; description?: string | null }> = [];
  products: any[] = [];
  suppliers: any[] = [];
  customers: any[] = [];
  sales: any[] = [];
  expenses: any[] = [];
  activeBillReceipt: any = null;
  showCategoryModal = false;
  catForm = { name: '', description: '' };

  cart: Array<{ product: any; qty: number }> = [];
  posCustomerId = '';
  posPaymentMethod: 'CASH' | 'UPI' | 'CARD' | 'CREDIT' = 'CASH';
  posDiscount = 0;

  prodForm = { name: '', sku: '', barcode: '', category: '', purchasePrice: 0, mrp: 100, sellingPrice: 100, taxPercent: 5, stockQty: 25 };
  supForm = { name: '', phone: '', email: '', gstNumber: '' };
  custForm = { name: '', phone: '', email: '', customerGroup: 'RETAIL' };
  expForm = { title: '', category: 'OPERATIONAL', amount: 500, expenseDate: new Date().toISOString().slice(0, 10), paymentMethod: 'CASH', notes: '' };

  isOwner(): boolean {
    return this.auth.currentUser()?.role === 'owner';
  }

  visibleTabs(): Array<{ key: RetailTab; label: string }> {
    return this.isOwner() ? this.tabs.filter((t) => t.key !== 'pos') : this.tabs;
  }

  categoriesList(): string[] {
    const set = new Set<string>();
    for (const c of this.categories) {
      if (c.name?.trim()) set.add(c.name.trim());
    }
    for (const p of this.products) {
      if (p.category?.trim()) set.add(p.category.trim());
    }
    return Array.from(set).sort();
  }

  allCategoryOptions(): string[] {
    return this.categoriesList();
  }

  categoryProductCount(catName: string): number {
    const key = catName.trim().toLowerCase();
    return this.products.filter((p) => (p.category || '').trim().toLowerCase() === key).length;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalFilteredCount / this.pageSize));
  }

  ngOnInit(): void {
    this.hasInitialized = true;
    this.loadTabData(this.activeTab);
  }

  navigateSection(tab: RetailTab): void {
    const role = this.auth.currentUser()?.role;
    if (role && tab !== 'overview') {
      void this.router.navigateByUrl(`/${role}/retail/${tab}`);
      return;
    }
    this.selectTab(tab);
  }

  selectTab(tab: RetailTab, emit = true): void {
    this.activeTab = tab;
    this.showForm = false;
    this.editingId = null;
    this.errorMsg = '';
    this.successMsg = '';
    this.searchTerm = '';
    this.selectedCategory = '';
    this.page = 1;
    if (emit) {
      const label = this.tabs.find((t) => t.key === tab)?.label;
      if (label) this.tabLabelChange.emit(label);
    }
    this.cdr.markForCheck();
    this.loadTabData(tab);
  }

  resetPage(): void {
    this.page = 1;
  }

  filteredProducts(): any[] {
    const q = this.searchTerm.trim().toLowerCase();
    const cat = this.selectedCategory.trim().toLowerCase();
    return this.products.filter((p) => {
      const matchCat = !cat || (p.category || '').trim().toLowerCase() === cat;
      const matchQ =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.barcode?.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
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
        this.http.get<any[]>(API_ENDPOINTS.retail.categories).subscribe({ next: (c) => { this.categories = c || []; this.cdr.markForCheck(); } });
        this.http.get<any[]>(API_ENDPOINTS.retail.customers).subscribe({ next: (c) => { this.customers = c; this.cdr.markForCheck(); } });
        this.http.get<any[]>(API_ENDPOINTS.retail.products).subscribe({ next: (d) => { this.products = d; done(); }, error: fail });
        break;
      case 'products':
        this.http.get<any[]>(API_ENDPOINTS.retail.categories).subscribe({ next: (c) => { this.categories = c || []; this.cdr.markForCheck(); } });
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
    if (this.saving || !this.cart.length) return;
    this.saving = true;
    this.errorMsg = '';
    const payload = {
      ...(this.posCustomerId ? { customerId: this.posCustomerId } : {}),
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
          this.posCustomerId = '';
          this.successMsg = `Billing #${sale.invoiceNumber} finalized (₹${sale.totalAmount}).`;
          this.activeBillReceipt = sale;
          this.loadTabData('pos');
        },
        error: (err) => {
          const msg = err?.error?.message;
          this.errorMsg = Array.isArray(msg) ? msg.join(' • ') : (msg || 'POS checkout failed.');
          this.cdr.markForCheck();
        },
      });
  }

  openBillReceipt(sale: any): void {
    this.activeBillReceipt = sale;
  }

  printReceipt(): void {
    if (typeof window !== 'undefined') window.print();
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

  cancelEdit(): void {
    this.showForm = false;
    this.editingId = null;
  }

  openCategoryModal(): void {
    this.catForm = { name: '', description: '' };
    this.showCategoryModal = true;
  }

  saveCategory(): void {
    if (!this.catForm.name.trim()) return;
    this.runMutation(
      this.http.post(API_ENDPOINTS.retail.categories, {
        name: this.catForm.name.trim(),
        description: this.catForm.description?.trim() || undefined,
      }),
      'products',
      'Category added.',
      () => {
        this.showCategoryModal = false;
      },
    );
  }

  deleteCategory(c: { id: string; name: string }): void {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    this.submitDelete(API_ENDPOINTS.retail.category(c.id), 'products');
  }

  openProductModal(): void {
    this.editingId = null;
    const firstCat = this.allCategoryOptions()[0] || '';
    this.prodForm = { name: '', sku: '', barcode: '', category: firstCat, purchasePrice: 0, mrp: 100, sellingPrice: 100, taxPercent: 5, stockQty: 25 };
    this.showForm = !this.showForm;
  }

  editProduct(p: any): void {
    this.editingId = p.id;
    this.prodForm = {
      name: p.name || '',
      sku: p.sku || '',
      barcode: p.barcode || '',
      category: p.category || '',
      purchasePrice: Number(p.purchasePrice || 0),
      mrp: Number(p.mrp || p.sellingPrice || 0),
      sellingPrice: Number(p.sellingPrice || 0),
      taxPercent: Number(p.taxPercent || 0),
      stockQty: Number(p.stockQty || 0),
    };
    this.showForm = true;
  }

  saveProduct(): void {
    const selling = Number(this.prodForm.sellingPrice || 0);
    const body = {
      ...this.prodForm,
      purchasePrice: Number(this.prodForm.purchasePrice || 0),
      mrp: Number(this.prodForm.mrp ?? selling),
      sellingPrice: selling,
      taxPercent: Number(this.prodForm.taxPercent || 0),
      stockQty: Number(this.prodForm.stockQty || 0),
    };
    if (this.editingId) {
      this.submitPatch(API_ENDPOINTS.retail.product(this.editingId), body, 'products');
    } else {
      this.submitPost(API_ENDPOINTS.retail.products, body, 'products');
    }
  }

  adjustProductStock(p: any): void {
    const raw = window.prompt(`Add stock quantity for ${p.name} (current: ${p.stockQty}):`, '10');
    if (raw === null) return;
    const qty = Number(raw);
    if (!Number.isFinite(qty) || qty === 0) return;
    this.submitPost(
      API_ENDPOINTS.retail.stockAdjust,
      { productId: p.id, movementType: qty > 0 ? 'ADJUSTMENT_IN' : 'ADJUSTMENT_OUT', quantity: Math.abs(Math.trunc(qty)), reference: 'Manual adjustment' },
      'products',
    );
  }

  deleteProduct(p: any): void {
    if (!window.confirm(`Delete product "${p.name}"?`)) return;
    this.submitDelete(API_ENDPOINTS.retail.product(p.id), 'products');
  }

  openSupplierModal(): void {
    this.editingId = null;
    this.supForm = { name: '', phone: '', email: '', gstNumber: '' };
    this.showForm = !this.showForm;
  }

  editSupplier(s: any): void {
    this.editingId = s.id;
    this.supForm = { name: s.name || '', phone: s.phone || '', email: s.email || '', gstNumber: s.gstNumber || '' };
    this.showForm = true;
  }

  saveSupplier(): void {
    if (this.editingId) {
      this.submitPatch(API_ENDPOINTS.retail.supplier(this.editingId), this.supForm, 'suppliers');
    } else {
      this.submitPost(API_ENDPOINTS.retail.suppliers, this.supForm, 'suppliers');
    }
  }

  deleteSupplier(s: any): void {
    if (!window.confirm(`Delete supplier "${s.name}"?`)) return;
    this.submitDelete(API_ENDPOINTS.retail.supplier(s.id), 'suppliers');
  }

  openCustomerModal(): void {
    this.editingId = null;
    this.custForm = { name: '', phone: '', email: '', customerGroup: 'RETAIL' };
    this.showForm = !this.showForm;
  }

  editCustomer(c: any): void {
    this.editingId = c.id;
    this.custForm = { name: c.name || '', phone: c.phone || '', email: c.email || '', customerGroup: c.customerGroup || 'RETAIL' };
    this.showForm = true;
  }

  saveCustomer(): void {
    if (this.editingId) {
      this.submitPatch(API_ENDPOINTS.retail.customer(this.editingId), this.custForm, 'customers');
    } else {
      this.submitPost(API_ENDPOINTS.retail.customers, this.custForm, 'customers');
    }
  }

  deleteCustomer(c: any): void {
    if (!window.confirm(`Delete customer "${c.name}"?`)) return;
    this.submitDelete(API_ENDPOINTS.retail.customer(c.id), 'customers');
  }

  openExpenseModal(): void {
    this.editingId = null;
    this.expForm = { title: '', category: 'OPERATIONAL', amount: 500, expenseDate: new Date().toISOString().slice(0, 10), paymentMethod: 'CASH', notes: '' };
    this.showForm = !this.showForm;
  }

  createExpense(): void {
    this.submitPost(API_ENDPOINTS.retail.expenses, { ...this.expForm, amount: Number(this.expForm.amount || 0) }, 'finance');
  }

  deleteExpense(e: any): void {
    if (!window.confirm(`Delete expense "${e.title}"?`)) return;
    this.submitDelete(API_ENDPOINTS.retail.expense(e.id), 'finance');
  }

  private submitPost(url: string, body: any, tab: RetailTab): void {
    this.runMutation(this.http.post(url, body), tab, 'Saved successfully.');
  }

  private submitPatch(url: string, body: any, tab: RetailTab): void {
    this.runMutation(this.http.patch(url, body), tab, 'Updated successfully.');
  }

  private submitDelete(url: string, tab: RetailTab): void {
    this.runMutation(this.http.delete(url), tab, 'Deleted successfully.');
  }

  private runMutation(obs: any, tab: RetailTab, msgOk: string, onDone?: () => void): void {
    if (this.saving) return;
    this.saving = true;
    this.errorMsg = '';
    obs
      .pipe(
        finalize(() => {
          this.saving = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          this.showForm = false;
          this.editingId = null;
          onDone?.();
          this.successMsg = msgOk;
          this.loadTabData(tab);
        },
        error: (err: any) => {
          const msg = err?.error?.message;
          this.errorMsg = Array.isArray(msg) ? msg.join(' • ') : (msg || 'Action failed.');
          this.cdr.markForCheck();
        },
      });
  }
}
