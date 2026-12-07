import { AuthUser } from '../auth/models/auth.model';

export interface RetailSidebarLink {
  label: string;
  route: string;
  industries?: string[];
  group?: string;
}

export function getRetailSidebarLinks(user: AuthUser): RetailSidebarLink[] {
  const base = `/${user.role}`;
  const label = (user.roleLabel || '').toUpperCase().replace(/\s+/g, '_');

  const allLinks: Record<string, RetailSidebarLink> = {
    pos: { label: 'POS Billing', route: `${base}/retail/pos`, group: 'Store & POS' },
    products: { label: 'Products & Inventory', route: `${base}/retail/products`, group: 'Store & POS' },
    sales: { label: 'Sales & Returns', route: `${base}/retail/sales`, group: 'Store & POS' },
    suppliers: { label: 'Suppliers & PO', route: `${base}/retail/suppliers`, group: 'Supply & Customers' },
    customers: { label: 'Customers & Credit', route: `${base}/retail/customers`, group: 'Supply & Customers' },
    finance: { label: 'Expenses & Cash', route: `${base}/retail/finance`, group: 'Finance & Ledger' },
  };

  let keys: string[];
  if (label === 'CASHIER' || label === 'SALES_EXECUTIVE') {
    keys = ['pos', 'sales', 'customers', 'products'];
  } else if (label === 'INVENTORY_MANAGER') {
    keys = ['products', 'suppliers', 'sales'];
  } else if (label === 'PURCHASE_MANAGER') {
    keys = ['suppliers', 'products', 'finance'];
  } else if (label === 'ACCOUNTANT') {
    keys = ['finance', 'sales', 'suppliers', 'customers'];
  } else {
    keys = ['pos', 'products', 'sales', 'suppliers', 'customers', 'finance'];
  }

  return [{ label: 'Dashboard', route: `${base}/dashboard` }, ...keys.map((k) => allLinks[k])];
}
