import type { Routes } from '@angular/router';

export const SUPER_ADMIN_SIDEBAR_LINKS: Array<{ label: string; route: string; group?: string; exact?: boolean }> = [
  { label: 'Dashboard', route: '/super-admin/dashboard' },
  { label: 'Organizations', route: '/super-admin/organizations', group: 'Tenants & Hub', exact: false },
  { label: 'Education Hub', route: '/super-admin/education-hub', group: 'Tenants & Hub' },
  { label: 'Contact Messages', route: '/super-admin/contact-messages', group: 'Tenants & Hub' },
  { label: 'Users & Roles', route: '/super-admin/users', group: 'Platform & Access' },
  { label: 'Modules & Permissions', route: '/super-admin/modules', group: 'Platform & Access' },
  { label: 'Platform Settings', route: '/super-admin/settings', group: 'Platform & Access' },
  { label: 'System & Audit Logs', route: '/super-admin/audit-logs', group: 'Platform & Access' },
];

export const SUPER_ADMIN_ROUTES: Routes = [
  {
    path: 'dashboard',
    data: { section: 'Dashboard' },
    loadComponent: () =>
      import('./pages/dashboard/super-admin-dashboard.page').then((m) => m.SuperAdminDashboardPage),
  },
  {
    path: 'organizations',
    data: { section: 'Organizations' },
    loadComponent: () =>
      import('./pages/dashboard/super-admin-dashboard.page').then((m) => m.SuperAdminDashboardPage),
  },
  {
    path: 'education-hub',
    data: { section: 'Education Hub' },
    loadComponent: () =>
      import('./pages/dashboard/super-admin-dashboard.page').then((m) => m.SuperAdminDashboardPage),
  },
  {
    path: 'contact-messages',
    data: { section: 'Contact Messages' },
    loadComponent: () =>
      import('./pages/dashboard/super-admin-dashboard.page').then((m) => m.SuperAdminDashboardPage),
  },
  {
    path: 'users',
    data: { section: 'Users & Roles' },
    loadComponent: () =>
      import('./pages/dashboard/super-admin-dashboard.page').then((m) => m.SuperAdminDashboardPage),
  },
  {
    path: 'modules',
    data: { section: 'Modules & Permissions' },
    loadComponent: () =>
      import('./pages/dashboard/super-admin-dashboard.page').then((m) => m.SuperAdminDashboardPage),
  },
  {
    path: 'settings',
    data: { section: 'Platform Settings' },
    loadComponent: () =>
      import('./pages/dashboard/super-admin-dashboard.page').then((m) => m.SuperAdminDashboardPage),
  },
  {
    path: 'audit-logs',
    data: { section: 'System & Audit Logs' },
    loadComponent: () =>
      import('./pages/dashboard/super-admin-dashboard.page').then((m) => m.SuperAdminDashboardPage),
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
