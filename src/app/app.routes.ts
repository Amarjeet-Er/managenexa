import type { Routes } from '@angular/router';

import { authGuard, guestGuard } from './auth/guards/auth.guard';
import { roleGuard } from './auth/guards/role.guard';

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
    loadComponent: () => import('./auth/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'signup',
    canActivate: [guestGuard],
    loadComponent: () => import('./auth/signup/signup.page').then((m) => m.SignupPage),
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
    loadChildren: () => import('./super-admin/super-admin.routes').then((m) => m.SUPER_ADMIN_ROUTES),
  },
  {
    path: 'owner',
    canActivate: [authGuard, roleGuard],
    data: { role: 'owner' },
    loadChildren: () => import('./owner/owner.routes').then((m) => m.OWNER_ROUTES),
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { role: 'admin' },
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: 'manager',
    canActivate: [authGuard, roleGuard],
    data: { role: 'manager' },
    loadChildren: () => import('./manager/manager.routes').then((m) => m.MANAGER_ROUTES),
  },
  {
    path: 'employee',
    canActivate: [authGuard, roleGuard],
    data: { role: 'employee' },
    loadChildren: () => import('./employee/employee.routes').then((m) => m.EMPLOYEE_ROUTES),
  },
  {
    path: 'teacher',
    canActivate: [authGuard, roleGuard],
    data: { role: 'teacher' },
    loadChildren: () => import('./teacher/teacher.routes').then((m) => m.TEACHER_ROUTES),
  },
  {
    path: 'student',
    canActivate: [authGuard, roleGuard],
    data: { role: 'student' },
    loadChildren: () => import('./student/student.routes').then((m) => m.STUDENT_ROUTES),
  },
  {
    path: 'parent',
    canActivate: [authGuard, roleGuard],
    data: { role: 'parent' },
    loadChildren: () => import('./parent/parent.routes').then((m) => m.PARENT_ROUTES),
  },
  {
    path: 'staff',
    canActivate: [authGuard, roleGuard],
    data: { role: 'staff' },
    loadChildren: () => import('./staff/staff.routes').then((m) => m.STAFF_ROUTES),
  },
  {
    path: 'customer',
    canActivate: [authGuard, roleGuard],
    data: { role: 'customer' },
    loadChildren: () => import('./customer/customer.routes').then((m) => m.CUSTOMER_ROUTES),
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
