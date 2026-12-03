import type { Routes } from '@angular/router';

export const MANAGER_SIDEBAR_LINKS: Array<{ label: string; route: string; industries?: string[] }> = [
  { label: 'Dashboard', route: '/manager/dashboard' },
  { label: 'Team Directory', route: '/manager/team' },
  { label: 'Departments', route: '/manager/departments' },
  { label: 'Education Ops', route: '/manager/education', industries: ['education'] },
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
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
];
