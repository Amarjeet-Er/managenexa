import type { Routes } from '@angular/router';

export const MANAGER_SIDEBAR_LINKS: Array<{ label: string; route: string; industries?: string[]; group?: string }> = [
  { label: 'Dashboard', route: '/manager/dashboard' },
  { label: 'Team Directory', route: '/manager/team', group: 'Team & Units' },
  { label: 'Departments', route: '/manager/departments', group: 'Team & Units' },
  { label: 'Education Ops', route: '/manager/education', industries: ['education'] },
  { label: 'Patients & MRN', route: '/manager/hospital/patients', industries: ['hospital'], group: 'Patient Care & OPD' },
  { label: 'Appointments & Queue', route: '/manager/hospital/appointments', industries: ['hospital'], group: 'Patient Care & OPD' },
  { label: 'OPD / Emergency / ICU', route: '/manager/hospital/clinical', industries: ['hospital'], group: 'Patient Care & OPD' },
  { label: 'IPD & Wards', route: '/manager/hospital/ipd', industries: ['hospital'], group: 'IPD & Surgery' },
  { label: 'Operation Theatre', route: '/manager/hospital/ot', industries: ['hospital'], group: 'IPD & Surgery' },
  { label: 'Pharmacy (FEFO)', route: '/manager/hospital/pharmacy', industries: ['hospital'], group: 'Pharmacy & Lab' },
  { label: 'Lab & Radiology', route: '/manager/hospital/diagnostics', industries: ['hospital'], group: 'Pharmacy & Lab' },
  { label: 'Blood Bank & Ops', route: '/manager/hospital/support', industries: ['hospital'], group: 'Pharmacy & Lab' },
  { label: 'Billing & TPA', route: '/manager/hospital/billing', industries: ['hospital'], group: 'Billing & Finance' },
  { label: 'POS Billing', route: '/manager/retail/pos', industries: ['business'], group: 'Store & POS' },
  { label: 'Products & Inventory', route: '/manager/retail/products', industries: ['business'], group: 'Store & POS' },
  { label: 'Sales & Returns', route: '/manager/retail/sales', industries: ['business'], group: 'Store & POS' },
  { label: 'Suppliers & PO', route: '/manager/retail/suppliers', industries: ['business'], group: 'Supply & Customers' },
  { label: 'Customers & Credit', route: '/manager/retail/customers', industries: ['business'], group: 'Supply & Customers' },
  { label: 'Expenses & Cash', route: '/manager/retail/finance', industries: ['business'], group: 'Finance & Ledger' },
];

export const MANAGER_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/manager-dashboard.page').then((m) => m.ManagerDashboardPage),
  },
  {
    path: 'team',
    loadComponent: () =>
      import('./pages/team/manager-team.page').then((m) => m.ManagerTeamPage),
  },
  {
    path: 'departments',
    loadComponent: () =>
      import('./pages/departments/manager-departments.page').then((m) => m.ManagerDepartmentsPage),
  },
  {
    path: 'education',
    loadComponent: () =>
      import('./pages/education/manager-education.page').then((m) => m.ManagerEducationPage),
  },
  {
    path: 'hospital/patients',
    data: { tab: 'patients' },
    loadComponent: () => import('../healthcare/hospital-module.page').then((m) => m.HospitalModulePage),
  },
  {
    path: 'hospital/appointments',
    data: { tab: 'appointments' },
    loadComponent: () => import('../healthcare/hospital-module.page').then((m) => m.HospitalModulePage),
  },
  {
    path: 'hospital/clinical',
    data: { tab: 'clinical' },
    loadComponent: () => import('../healthcare/hospital-module.page').then((m) => m.HospitalModulePage),
  },
  {
    path: 'hospital/ipd',
    data: { tab: 'ipd' },
    loadComponent: () => import('../healthcare/hospital-module.page').then((m) => m.HospitalModulePage),
  },
  {
    path: 'hospital/ot',
    data: { tab: 'ot' },
    loadComponent: () => import('../healthcare/hospital-module.page').then((m) => m.HospitalModulePage),
  },
  {
    path: 'hospital/pharmacy',
    data: { tab: 'pharmacy' },
    loadComponent: () => import('../healthcare/hospital-module.page').then((m) => m.HospitalModulePage),
  },
  {
    path: 'hospital/diagnostics',
    data: { tab: 'diagnostics' },
    loadComponent: () => import('../healthcare/hospital-module.page').then((m) => m.HospitalModulePage),
  },
  {
    path: 'hospital/billing',
    data: { tab: 'billing' },
    loadComponent: () => import('../healthcare/hospital-module.page').then((m) => m.HospitalModulePage),
  },
  {
    path: 'hospital/support',
    data: { tab: 'support' },
    loadComponent: () => import('../healthcare/hospital-module.page').then((m) => m.HospitalModulePage),
  },
  {
    path: 'retail/pos',
    data: { tab: 'pos' },
    loadComponent: () => import('../retail/retail-module.page').then((m) => m.RetailModulePage),
  },
  {
    path: 'retail/products',
    data: { tab: 'products' },
    loadComponent: () => import('../retail/retail-module.page').then((m) => m.RetailModulePage),
  },
  {
    path: 'retail/suppliers',
    data: { tab: 'suppliers' },
    loadComponent: () => import('../retail/retail-module.page').then((m) => m.RetailModulePage),
  },
  {
    path: 'retail/customers',
    data: { tab: 'customers' },
    loadComponent: () => import('../retail/retail-module.page').then((m) => m.RetailModulePage),
  },
  {
    path: 'retail/sales',
    data: { tab: 'sales' },
    loadComponent: () => import('../retail/retail-module.page').then((m) => m.RetailModulePage),
  },
  {
    path: 'retail/finance',
    data: { tab: 'finance' },
    loadComponent: () => import('../retail/retail-module.page').then((m) => m.RetailModulePage),
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
];
