import type { Routes } from '@angular/router';

export const OWNER_SIDEBAR_LINKS = [
  { label: 'Overview', route: '/owner/dashboard' },
  { label: 'Organization Users', route: '/owner/users' },
  { label: 'Branches', route: '/owner/branches' },
  { label: 'Departments', route: '/owner/departments' },
  { label: 'Organization Profile', route: '/owner/profile' },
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
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
];
