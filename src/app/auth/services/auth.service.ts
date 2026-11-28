import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

import { MOCK_USERS } from '../mock-data/mock-users.data';
import { ORG_DASHBOARD_CONFIGS } from '../mock-data/org-dashboard-config.data';
import {
  AuthUser,
  LoginResult,
  MockUser,
  OrgDashboardConfig,
  OrganizationType,
  UserRole,
} from '../models/auth.model';

const SESSION_STORAGE_KEY = 'managenexa_auth_user';
const REMEMBER_EMAIL_KEY = 'managenexa_remembered_email';
const REGISTERED_USERS_KEY = 'managenexa_registered_users';

const VALID_ROLES: readonly UserRole[] = [
  'super-admin',
  'owner',
  'admin',
  'manager',
  'employee',
  'teacher',
  'student',
  'parent',
  'staff',
  'customer',
];

const VALID_ORG_TYPES: readonly OrganizationType[] = [
  'company',
  'shop',
  'school',
  'college',
  'coaching',
  'factory',
  'hospital',
  'other',
];

const ROLE_LABELS: Record<UserRole, string> = {
  'super-admin': 'Super Admin',
  owner: 'Owner',
  admin: 'Admin',
  manager: 'Manager',
  employee: 'Employee',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent',
  staff: 'Staff',
  customer: 'Customer',
};

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  organizationType: OrganizationType;
  organizationName: string;
  branchName: string;
  role: UserRole;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUserSignal = signal<AuthUser | null>(this.loadStoredUser());

  readonly currentUser = this.currentUserSignal.asReadonly();

  constructor(private readonly router: Router) {}

  isAuthenticated(): boolean {
    return this.currentUserSignal() !== null;
  }

  getUserRole(): UserRole | null {
    return this.currentUserSignal()?.role ?? null;
  }

  getOrganizationType(): OrganizationType | null {
    return this.currentUserSignal()?.organizationType ?? null;
  }

  hasValidRoleAndOrg(): boolean {
    const user = this.currentUserSignal();
    if (!user) {
      return false;
    }
    return VALID_ROLES.includes(user.role) && VALID_ORG_TYPES.includes(user.organizationType);
  }

  getDashboardRoute(): string {
    return this.currentUserSignal()?.dashboardRoute ?? '/login';
  }

  getOrgConfig(): OrgDashboardConfig {
    const orgType = this.currentUserSignal()?.organizationType ?? 'company';
    return ORG_DASHBOARD_CONFIGS[orgType] ?? ORG_DASHBOARD_CONFIGS.company;
  }

  getRememberedEmail(): string {
    if (typeof localStorage === 'undefined') {
      return '';
    }
    return localStorage.getItem(REMEMBER_EMAIL_KEY) ?? '';
  }

  login(email: string, password: string, rememberMe: boolean): LoginResult {
    const normalizedEmail = email.trim().toLowerCase();
    const allUsers = [...MOCK_USERS, ...this.loadRegisteredUsers()];
    const matched = allUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password,
    );

    if (!matched) {
      return {
        success: false,
        message: 'Invalid email address or password. Please check your credentials and try again.',
      };
    }

    const { password: _omitted, ...safeUser } = matched;
    this.currentUserSignal.set(safeUser);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, matched.email);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    }

    return {
      success: true,
      message: `Signed in to ${safeUser.organizationName} as ${safeUser.roleLabel}. Redirecting...`,
      user: safeUser,
    };
  }

  register(payload: SignupPayload): LoginResult {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const existingUsers = [...MOCK_USERS, ...this.loadRegisteredUsers()];
    if (existingUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return {
        success: false,
        message: 'An account with this email address already exists. Please login instead.',
      };
    }

    const newUser: MockUser = {
      id: `usr-reg-${Date.now()}`,
      email: payload.email.trim(),
      password: payload.password,
      role: payload.role,
      roleLabel: ROLE_LABELS[payload.role] ?? 'Admin',
      name: payload.name.trim(),
      organizationType: payload.organizationType,
      organizationName: payload.organizationName.trim(),
      branchName: payload.branchName.trim() || 'Main Branch',
      permissions: [`${payload.organizationType}:access`, `${payload.role}:dashboard`],
      dashboardRoute: `/${payload.role}/dashboard`,
    };

    const registered = this.loadRegisteredUsers();
    registered.push(newUser);

    const { password: _omitted, ...safeUser } = newUser;
    this.currentUserSignal.set(safeUser);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(registered));
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));
    }

    return {
      success: true,
      message: `Account created for ${safeUser.organizationName}! Redirecting to your ${safeUser.roleLabel} dashboard...`,
      user: safeUser,
    };
  }

  logout(): void {
    this.currentUserSignal.set(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
    void this.router.navigate(['/login']);
  }

  requestPasswordReset(email: string): { found: boolean; message: string } {
    const normalized = email.trim().toLowerCase();
    const allUsers = [...MOCK_USERS, ...this.loadRegisteredUsers()];
    const exists = allUsers.some((u) => u.email.toLowerCase() === normalized);
    if (!exists) {
      return {
        found: false,
        message: 'No ManageNexa account was found with that email address.',
      };
    }
    return {
      found: true,
      message:
        'Mock reset link generated! Since this is a frontend-only demo, please use the dummy credentials listed on the Login page.',
    };
  }

  private loadRegisteredUsers(): MockUser[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    try {
      const raw = localStorage.getItem(REGISTERED_USERS_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as MockUser[]) : [];
    } catch {
      return [];
    }
  }

  private loadStoredUser(): AuthUser | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as AuthUser;
      if (
        parsed &&
        VALID_ROLES.includes(parsed.role) &&
        VALID_ORG_TYPES.includes(parsed.organizationType) &&
        parsed.email &&
        parsed.dashboardRoute
      ) {
        return parsed;
      }
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    } catch {
      return null;
    }
  }
}
