import type { Routes } from '@angular/router';

export const ADMIN_SIDEBAR_LINKS: Array<{ label: string; route: string; industries?: string[]; group?: string }> = [
  { label: 'Dashboard', route: '/admin/dashboard' },
  { label: 'Users & Staff', route: '/admin/users', group: 'Administration' },
  { label: 'Branches', route: '/admin/branches', group: 'Administration' },
  { label: 'Departments', route: '/admin/departments', group: 'Administration' },
  { label: 'Roles & Permissions', route: '/admin/roles', group: 'Administration' },
  { label: 'Classes & Students', route: '/admin/education', industries: ['education'], group: 'Academics' },
  { label: 'Attendance', route: '/admin/education/attendance', industries: ['education'], group: 'Academics' },
  { label: 'Staff Attendance', route: '/admin/education/staff-attendance', industries: ['education'], group: 'Academics' },
  { label: 'Exams & Tests', route: '/admin/education/exams', industries: ['education'], group: 'Academics' },
  { label: 'Fees & Billing', route: '/admin/education/fees', industries: ['education'], group: 'Finance & Ops' },
  { label: 'Doubts & Q&A', route: '/admin/education/doubts', industries: ['education'], group: 'Academics' },
  { label: 'Campus & Expenses', route: '/admin/education/campus-ops', industries: ['education'], group: 'Finance & Ops' },
  { label: 'Patients & MRN', route: '/admin/hospital/patients', industries: ['hospital'], group: 'Patient Care & OPD' },
  { label: 'Appointments & Queue', route: '/admin/hospital/appointments', industries: ['hospital'], group: 'Patient Care & OPD' },
  { label: 'OPD / Emergency / ICU', route: '/admin/hospital/clinical', industries: ['hospital'], group: 'Patient Care & OPD' },
  { label: 'IPD & Wards', route: '/admin/hospital/ipd', industries: ['hospital'], group: 'IPD & Surgery' },
  { label: 'Operation Theatre', route: '/admin/hospital/ot', industries: ['hospital'], group: 'IPD & Surgery' },
  { label: 'Pharmacy (FEFO)', route: '/admin/hospital/pharmacy', industries: ['hospital'], group: 'Pharmacy & Lab' },
  { label: 'Lab & Radiology', route: '/admin/hospital/diagnostics', industries: ['hospital'], group: 'Pharmacy & Lab' },
  { label: 'Blood Bank & Ops', route: '/admin/hospital/support', industries: ['hospital'], group: 'Pharmacy & Lab' },
  { label: 'Billing & TPA', route: '/admin/hospital/billing', industries: ['hospital'], group: 'Billing & Finance' },
  { label: 'Payroll Approvals', route: '/admin/hospital/payroll', industries: ['hospital'], group: 'Billing & Finance' },
  { label: 'Staff Meetings', route: '/admin/hospital/meetings', industries: ['hospital'], group: 'Administration' },
  { label: 'POS Billing', route: '/admin/retail/pos', industries: ['business'], group: 'Store & POS' },
  { label: 'Products & Inventory', route: '/admin/retail/products', industries: ['business'], group: 'Store & POS' },
  { label: 'Sales & Returns', route: '/admin/retail/sales', industries: ['business'], group: 'Store & POS' },
  { label: 'Suppliers & PO', route: '/admin/retail/suppliers', industries: ['business'], group: 'Supply & Customers' },
  { label: 'Customers & Credit', route: '/admin/retail/customers', industries: ['business'], group: 'Supply & Customers' },
  { label: 'Expenses & Cash', route: '/admin/retail/finance', industries: ['business'], group: 'Finance & Ledger' },
  { label: 'Shifts & Lines', route: '/admin/ops/shifts', industries: ['factory'], group: 'Plant & Production' },
  { label: 'Production Batches', route: '/admin/ops/production', industries: ['factory'], group: 'Plant & Production' },
  { label: 'Raw Material & Stock', route: '/admin/ops/inventory', industries: ['factory'], group: 'Plant & Production' },
  { label: 'Worker Tasks & Safety', route: '/admin/ops/tasks', industries: ['factory'], group: 'Workforce & Ledger' },
  { label: 'Plant Expenses', route: '/admin/ops/expenses', industries: ['factory'], group: 'Workforce & Ledger' },
  { label: 'Notices & Circulars', route: '/admin/ops/notices', industries: ['factory'], group: 'Workforce & Ledger' },
  { label: 'Tasks & Work Items', route: '/admin/ops/tasks', industries: ['other', 'company'], group: 'Operations' },
  { label: 'Schedules & Events', route: '/admin/ops/shifts', industries: ['other', 'company'], group: 'Operations' },
  { label: 'Resources & Stock', route: '/admin/ops/inventory', industries: ['other', 'company'], group: 'Operations' },
  { label: 'Expenses & Budget', route: '/admin/ops/expenses', industries: ['other', 'company'], group: 'Finance & Notices' },
  { label: 'Notices & Circulars', route: '/admin/ops/notices', industries: ['other', 'company'], group: 'Finance & Notices' },
];

export const ADMIN_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/admin-dashboard.page').then((m) => m.AdminDashboardPage),
  },
  {
    path: 'users',
    loadComponent: () => import('./pages/users/admin-users.page').then((m) => m.AdminUsersPage),
  },
  {
    path: 'users/create',
    loadComponent: () =>
      import('./pages/user-create/admin-user-create.page').then((m) => m.AdminUserCreatePage),
  },
  {
    path: 'branches',
    loadComponent: () =>
      import('./pages/branches/admin-branches.page').then((m) => m.AdminBranchesPage),
  },
  {
    path: 'departments',
    loadComponent: () =>
      import('./pages/departments/admin-departments.page').then((m) => m.AdminDepartmentsPage),
  },
  {
    path: 'roles',
    loadComponent: () =>
      import('./pages/roles/admin-roles.page').then((m) => m.AdminRolesPage),
  },
  {
    path: 'education',
    data: { tab: 'units' },
    loadComponent: () =>
      import('./pages/education/admin-education.page').then((m) => m.AdminEducationPage),
  },
  {
    path: 'education/attendance',
    data: { tab: 'attendance' },
    loadComponent: () =>
      import('./pages/education/admin-education.page').then((m) => m.AdminEducationPage),
  },
  {
    path: 'education/exams',
    data: { tab: 'exams' },
    loadComponent: () =>
      import('./pages/education/admin-education.page').then((m) => m.AdminEducationPage),
  },
  {
    path: 'education/fees',
    data: { tab: 'fees' },
    loadComponent: () =>
      import('./pages/education/admin-education.page').then((m) => m.AdminEducationPage),
  },
  {
    path: 'education/staff-attendance',
    data: { tab: 'staffAttendance' },
    loadComponent: () =>
      import('./pages/education/admin-education.page').then((m) => m.AdminEducationPage),
  },
  {
    path: 'education/doubts',
    data: { tab: 'doubts' },
    loadComponent: () =>
      import('./pages/education/admin-education.page').then((m) => m.AdminEducationPage),
  },
  {
    path: 'education/campus-ops',
    data: { tab: 'campusOps' },
    loadComponent: () =>
      import('./pages/education/admin-education.page').then((m) => m.AdminEducationPage),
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
