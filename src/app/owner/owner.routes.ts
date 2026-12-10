import type { Routes } from '@angular/router';

export const OWNER_SIDEBAR_LINKS: Array<{ label: string; route: string; industries?: string[]; group?: string }> = [
  { label: 'Dashboard', route: '/owner/dashboard' },
  { label: 'Organization Users', route: '/owner/users', group: 'Organization' },
  { label: 'Branches History', route: '/owner/branches', group: 'Organization' },
  { label: 'Departments History', route: '/owner/departments', group: 'Organization' },
  { label: 'Organization Profile', route: '/owner/profile', group: 'Organization' },
  { label: 'Classes & Students', route: '/owner/education', industries: ['education'], group: 'Academics' },
  { label: 'Attendance', route: '/owner/education/attendance', industries: ['education'], group: 'Academics' },
  { label: 'Staff Attendance', route: '/owner/education/staff-attendance', industries: ['education'], group: 'Academics' },
  { label: 'Exams & Tests', route: '/owner/education/exams', industries: ['education'], group: 'Academics' },
  { label: 'Fees & Billing', route: '/owner/education/fees', industries: ['education'], group: 'Finance & Ops' },
  { label: 'Doubts & Q&A', route: '/owner/education/doubts', industries: ['education'], group: 'Academics' },
  { label: 'Campus & Expenses', route: '/owner/education/campus-ops', industries: ['education'], group: 'Finance & Ops' },
  { label: 'Patients & MRN', route: '/owner/hospital/patients', industries: ['hospital'], group: 'Patient Care & OPD' },
  { label: 'Appointments & Queue', route: '/owner/hospital/appointments', industries: ['hospital'], group: 'Patient Care & OPD' },
  { label: 'OPD / Emergency / ICU', route: '/owner/hospital/clinical', industries: ['hospital'], group: 'Patient Care & OPD' },
  { label: 'IPD & Wards', route: '/owner/hospital/ipd', industries: ['hospital'], group: 'IPD & Surgery' },
  { label: 'Operation Theatre', route: '/owner/hospital/ot', industries: ['hospital'], group: 'IPD & Surgery' },
  { label: 'Pharmacy (FEFO)', route: '/owner/hospital/pharmacy', industries: ['hospital'], group: 'Pharmacy & Lab' },
  { label: 'Lab & Radiology', route: '/owner/hospital/diagnostics', industries: ['hospital'], group: 'Pharmacy & Lab' },
  { label: 'Blood Bank & Ops', route: '/owner/hospital/support', industries: ['hospital'], group: 'Pharmacy & Lab' },
  { label: 'Billing & TPA', route: '/owner/hospital/billing', industries: ['hospital'], group: 'Billing & Finance' },
  { label: 'Payroll Overview', route: '/owner/hospital/payroll', industries: ['hospital'], group: 'Billing & Finance' },
  { label: 'Staff Meetings', route: '/owner/hospital/meetings', industries: ['hospital'], group: 'Administration' },
  { label: 'Products & Inventory', route: '/owner/retail/products', industries: ['business'], group: 'Store & POS' },
  { label: 'Sales & Returns', route: '/owner/retail/sales', industries: ['business'], group: 'Store & POS' },
  { label: 'Suppliers & PO', route: '/owner/retail/suppliers', industries: ['business'], group: 'Supply & Customers' },
  { label: 'Customers & Credit', route: '/owner/retail/customers', industries: ['business'], group: 'Supply & Customers' },
  { label: 'Expenses & Cash', route: '/owner/retail/finance', industries: ['business'], group: 'Finance & Ledger' },
  { label: 'Shifts & Lines', route: '/owner/ops/shifts', industries: ['factory'], group: 'Plant & Production' },
  { label: 'Production Batches', route: '/owner/ops/production', industries: ['factory'], group: 'Plant & Production' },
  { label: 'Raw Material & Stock', route: '/owner/ops/inventory', industries: ['factory'], group: 'Plant & Production' },
  { label: 'Worker Tasks & Safety', route: '/owner/ops/tasks', industries: ['factory'], group: 'Workforce & Ledger' },
  { label: 'Plant Expenses', route: '/owner/ops/expenses', industries: ['factory'], group: 'Workforce & Ledger' },
  { label: 'Notices & Circulars', route: '/owner/ops/notices', industries: ['factory'], group: 'Workforce & Ledger' },
  { label: 'Tasks & Work Items', route: '/owner/ops/tasks', industries: ['other', 'company'], group: 'Operations' },
  { label: 'Schedules & Events', route: '/owner/ops/shifts', industries: ['other', 'company'], group: 'Operations' },
  { label: 'Resources & Stock', route: '/owner/ops/inventory', industries: ['other', 'company'], group: 'Operations' },
  { label: 'Expenses & Budget', route: '/owner/ops/expenses', industries: ['other', 'company'], group: 'Finance & Notices' },
  { label: 'Notices & Circulars', route: '/owner/ops/notices', industries: ['other', 'company'], group: 'Finance & Notices' },
];

export const OWNER_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/owner-dashboard.page').then((m) => m.OwnerDashboardPage),
  },
  {
    path: 'users',
    loadComponent: () => import('./pages/users/owner-users.page').then((m) => m.OwnerUsersPage),
  },
  {
    path: 'users/create',
    loadComponent: () =>
      import('./pages/user-create/owner-user-create.page').then((m) => m.OwnerUserCreatePage),
  },
  {
    path: 'branches',
    loadComponent: () => import('./pages/branches/owner-branches.page').then((m) => m.OwnerBranchesPage),
  },
  {
    path: 'departments',
    loadComponent: () => import('./pages/departments/owner-departments.page').then((m) => m.OwnerDepartmentsPage),
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/owner-profile.page').then((m) => m.OwnerProfilePage),
  },
  {
    path: 'education',
    data: { tab: 'units' },
    loadComponent: () => import('./pages/education/owner-education.page').then((m) => m.OwnerEducationPage),
  },
  {
    path: 'education/attendance',
    data: { tab: 'attendance' },
    loadComponent: () => import('./pages/education/owner-education.page').then((m) => m.OwnerEducationPage),
  },
  {
    path: 'education/staff-attendance',
    data: { tab: 'staffAttendance' },
    loadComponent: () => import('./pages/education/owner-education.page').then((m) => m.OwnerEducationPage),
  },
  {
    path: 'education/exams',
    data: { tab: 'exams' },
    loadComponent: () => import('./pages/education/owner-education.page').then((m) => m.OwnerEducationPage),
  },
  {
    path: 'education/fees',
    data: { tab: 'fees' },
    loadComponent: () => import('./pages/education/owner-education.page').then((m) => m.OwnerEducationPage),
  },
  {
    path: 'education/doubts',
    data: { tab: 'doubts' },
    loadComponent: () => import('./pages/education/owner-education.page').then((m) => m.OwnerEducationPage),
  },
  {
    path: 'education/campus-ops',
    data: { tab: 'campusOps' },
    loadComponent: () => import('./pages/education/owner-education.page').then((m) => m.OwnerEducationPage),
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
    path: 'hospital/payroll',
    data: { tab: 'payroll' },
    loadComponent: () => import('../healthcare/hospital-module.page').then((m) => m.HospitalModulePage),
  },
  {
    path: 'hospital/meetings',
    data: { tab: 'meetings' },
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
    path: 'ops/shifts',
    data: { tab: 'shifts' },
    loadComponent: () => import('../operations/operations-module.page').then((m) => m.OperationsModulePage),
  },
  {
    path: 'ops/production',
    data: { tab: 'production' },
    loadComponent: () => import('../operations/operations-module.page').then((m) => m.OperationsModulePage),
  },
  {
    path: 'ops/inventory',
    data: { tab: 'inventory' },
    loadComponent: () => import('../operations/operations-module.page').then((m) => m.OperationsModulePage),
  },
  {
    path: 'ops/tasks',
    data: { tab: 'tasks' },
    loadComponent: () => import('../operations/operations-module.page').then((m) => m.OperationsModulePage),
  },
  {
    path: 'ops/expenses',
    data: { tab: 'expenses' },
    loadComponent: () => import('../operations/operations-module.page').then((m) => m.OperationsModulePage),
  },
  {
    path: 'ops/notices',
    data: { tab: 'notices' },
    loadComponent: () => import('../operations/operations-module.page').then((m) => m.OperationsModulePage),
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
];
