import type { Routes } from '@angular/router';

export const ADMIN_SIDEBAR_LINKS: Array<{ label: string; route: string; industries?: string[] }> = [
  { label: 'Dashboard', route: '/admin/dashboard' },
  { label: 'Users & Staff', route: '/admin/users' },
  { label: 'Branches', route: '/admin/branches' },
  { label: 'Departments', route: '/admin/departments' },
  { label: 'Roles & Permissions', route: '/admin/roles' },
  { label: 'Classes & Students', route: '/admin/education', industries: ['education'] },
  { label: 'Attendance', route: '/admin/education/attendance', industries: ['education'] },
  { label: 'Staff Attendance', route: '/admin/education/staff-attendance', industries: ['education'] },
  { label: 'Exams & Tests', route: '/admin/education/exams', industries: ['education'] },
  { label: 'Fees & Billing', route: '/admin/education/fees', industries: ['education'] },
  { label: 'Doubts & Q&A', route: '/admin/education/doubts', industries: ['education'] },
  { label: 'Campus & Expenses', route: '/admin/education/campus-ops', industries: ['education'] },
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
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
];
