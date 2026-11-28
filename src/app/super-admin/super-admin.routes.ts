import type { Routes } from '@angular/router';

export const SUPER_ADMIN_SIDEBAR_LINKS = [
  { label: 'Dashboard', route: '/super-admin/dashboard' },
  { label: 'Organizations', route: '/super-admin/organizations' },
];

export const SUPER_ADMIN_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/super-admin-dashboard.page').then((m) => m.SuperAdminDashboardPage),
  },
  {
    path: 'organizations',
    loadComponent: () =>
      import('./pages/organizations/super-admin-organizations.page').then(
        (m) => m.SuperAdminOrganizationsPage,
      ),
  },
  {
    path: 'organizations/:id',
    loadComponent: () =>
      import('./pages/organization-detail/super-admin-organization-detail.page').then(
        (m) => m.SuperAdminOrganizationDetailPage,
      ),
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
];
