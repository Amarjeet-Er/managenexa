import type { Routes } from '@angular/router';

export const CUSTOMER_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/customer-dashboard.page').then((m) => m.CustomerDashboardPage),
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
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
];
