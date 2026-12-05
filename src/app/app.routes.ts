import type { Routes } from '@angular/router';

import { ADMIN_ROUTES } from './admin/admin.routes';
import { authGuard, guestGuard } from './auth/guards/auth.guard';
import { roleGuard } from './auth/guards/role.guard';
import { LoginPage } from './auth/login/login.page';
import { SignupPage } from './auth/signup/signup.page';
import { CUSTOMER_ROUTES } from './customer/customer.routes';
import { EMPLOYEE_ROUTES } from './employee/employee.routes';
import { MANAGER_ROUTES } from './manager/manager.routes';
import { OWNER_ROUTES } from './owner/owner.routes';
import { PARENT_ROUTES } from './parent/parent.routes';
import { STAFF_ROUTES } from './staff/staff.routes';
import { STUDENT_ROUTES } from './student/student.routes';
import { SUPER_ADMIN_ROUTES } from './super-admin/super-admin.routes';
import { TEACHER_ROUTES } from './teacher/teacher.routes';

export const routes: Routes = [
  /* ── Public Landing & Marketing Routes ── */
  {
    path: '',
    pathMatch: 'full',
    canActivate: [guestGuard],
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'home',
    canActivate: [guestGuard],
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'solutions',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/solutions/solutions.page').then((m) => m.SolutionsPage),
  },
  {
    path: 'industries',
    canActivate: [guestGuard],
    loadComponent: () => import('./sections/industries/industries.component').then((m) => m.IndustriesComponent),
  },
  {
    path: 'features',
    canActivate: [guestGuard],
    loadComponent: () => import('./sections/features/features.component').then((m) => m.FeaturesComponent),
  },
  {
    path: 'how-it-works',
    canActivate: [guestGuard],
    loadComponent: () => import('./sections/how-it-works/how-it-works.component').then((m) => m.HowItWorksComponent),
  },
  {
    path: 'dashboard',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./sections/dashboard-preview/dashboard-preview.component').then((m) => m.DashboardPreviewComponent),
  },
  {
    path: 'pricing',
    canActivate: [guestGuard],
    loadComponent: () => import('./sections/pricing/pricing.component').then((m) => m.PricingComponent),
  },
  {
    path: 'about',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/about/about.page').then((m) => m.AboutPage),
  },
  {
    path: 'testimonials',
    canActivate: [guestGuard],
    loadComponent: () => import('./sections/testimonials/testimonials.component').then((m) => m.TestimonialsComponent),
  },
  {
    path: 'faq',
    canActivate: [guestGuard],
    loadComponent: () => import('./sections/faq/faq.component').then((m) => m.FaqComponent),
  },
  {
    path: 'contact',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/contact/contact.page').then((m) => m.ContactPage),
  },

  /* ── Authentication Routes ── */
  {
    path: 'login',
    canActivate: [guestGuard],
    component: LoginPage,
  },
  {
    path: 'signup',
    canActivate: [guestGuard],
    component: SignupPage,
  },
  {
    path: 'registration-success',
    loadComponent: () =>
      import('./auth/registration-success/registration-success.page').then((m) => m.RegistrationSuccessPage),
  },
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./auth/forgot-password/forgot-password.page').then((m) => m.ForgotPasswordPage),
  },

  /* ── 10 Common Role Dashboards (Shared Across All 8 Organization Types) ── */
  {
    path: 'super-admin',
    canActivate: [authGuard, roleGuard],
    data: { role: 'super-admin' },
    children: SUPER_ADMIN_ROUTES,
  },
  {
    path: 'owner',
    canActivate: [authGuard, roleGuard],
    data: { role: 'owner' },
    children: OWNER_ROUTES,
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { role: 'admin' },
    children: ADMIN_ROUTES,
  },
  {
    path: 'manager',
    canActivate: [authGuard, roleGuard],
    data: { role: 'manager' },
    children: MANAGER_ROUTES,
  },
  {
    path: 'employee',
    canActivate: [authGuard, roleGuard],
    data: { role: 'employee' },
    children: EMPLOYEE_ROUTES,
  },
  {
    path: 'teacher',
    canActivate: [authGuard, roleGuard],
    data: { role: 'teacher' },
    children: TEACHER_ROUTES,
  },
  {
    path: 'student',
    canActivate: [authGuard, roleGuard],
    data: { role: 'student' },
    children: STUDENT_ROUTES,
  },
  {
    path: 'parent',
    canActivate: [authGuard, roleGuard],
    data: { role: 'parent' },
    children: PARENT_ROUTES,
  },
  {
    path: 'staff',
    canActivate: [authGuard, roleGuard],
    data: { role: 'staff' },
    children: STAFF_ROUTES,
  },
  {
    path: 'customer',
    canActivate: [authGuard, roleGuard],
    data: { role: 'customer' },
    children: CUSTOMER_ROUTES,
  },

  /* ── Common Status & Error Pages ── */
  {
    path: 'pending-approval',
    loadComponent: () =>
      import('./auth/status/pending-approval.page').then((m) => m.PendingApprovalPage),
  },
  {
    path: 'rejected',
    loadComponent: () => import('./auth/status/rejected.page').then((m) => m.RejectedPage),
  },
  {
    path: 'suspended',
    loadComponent: () => import('./auth/status/suspended.page').then((m) => m.SuspendedPage),
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./auth/unauthorized/unauthorized.page').then((m) => m.UnauthorizedPage),
  },
  {
    path: 'not-found',
    loadComponent: () => import('./auth/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
  {
    path: '**',
    redirectTo: 'not-found',
  },
];
