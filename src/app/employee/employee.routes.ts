import type { Routes } from '@angular/router';

export const EMPLOYEE_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/employee-dashboard.page').then((m) => m.EmployeeDashboardPage),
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
