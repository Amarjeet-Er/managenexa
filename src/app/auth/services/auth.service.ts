import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api-endpoints';
import { ToastService } from '../../shared/services/toast.service';
import {
  AuthUser,
  InstitutionType,
  LoginResult,
  OrgDashboardConfig,
  OrganizationRecord,
  OrganizationType,
  UserRole,
} from '../models/auth.model';
import { OwnerRegistrationPayload, PlatformDataService } from './platform-data.service';

const SESSION_STORAGE_KEY = 'managezio_auth_user_v2';
const ACCESS_TOKEN_KEY = 'managezio_access_token';
const REFRESH_TOKEN_KEY = 'managezio_refresh_token';
const REMEMBER_EMAIL_KEY = 'managezio_remembered_email';
const STATUS_CONTEXT_KEY = 'managezio_status_context';

export interface StatusContext {
  organizationName: string;
  email: string;
  rejectionReason?: string;
}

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
  'business',
  'education',
  'factory',
  'hospital',
  'other',
];

const VALID_INSTITUTION_TYPES: readonly InstitutionType[] = ['school', 'college', 'coaching'];

interface BackendLoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    isSuperAdmin: boolean;
    status: string;
    roles: string[];
    permissions: string[];
    organization: {
      id: string;
      orgCode: string;
      name: string;
      industry: string;
      institutionType?: string | null;
      subType?: string | null;
      status: string;
    } | null;
  };
}

interface BackendSignupResponse {
  otpRequired?: boolean;
  emailSent?: boolean;
  approvalTimeline?: string;
  message: string;
  organization: {
    id: string;
    orgCode: string;
    name: string;
    industry: string;
    institutionType?: string | null;
    subType?: string | null;
    status: string;
  };
  owner: {
    id: string;
    email: string;
    fullName: string;
    status: string;
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUserSignal = signal<AuthUser | null>(this.loadStoredUser());
  private readonly statusContextSignal = signal<StatusContext | null>(this.loadStatusContext());
  private readonly dashboardConfigSignal = signal<OrgDashboardConfig | null>(null);
  private dashboardLoadPromise: Promise<void> | null = null;
  private dashboardLoadedForUserId: string | null = null;
  private readonly liveStatsSignal = signal<{
    totalUsers: number;
    activeUsers: number;
    branchesCount: number;
    departmentsCount: number;
  }>({
    totalUsers: 0,
    activeUsers: 0,
    branchesCount: 0,
    departmentsCount: 0,
  });

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly statusContext = this.statusContextSignal.asReadonly();
  readonly liveStats = this.liveStatsSignal.asReadonly();

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
    private readonly platformData: PlatformDataService,
    private readonly toast: ToastService,
  ) {
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event: StorageEvent) => {
        if (
          event.key === SESSION_STORAGE_KEY ||
          event.key === ACCESS_TOKEN_KEY ||
          event.key === null
        ) {
          const updatedUser = this.loadStoredUser();
          const hasToken = !!this.getAccessToken();
          if (!updatedUser || !hasToken) {
            this.currentUserSignal.set(null);
            this.dashboardConfigSignal.set(null);
          } else {
            this.currentUserSignal.set(updatedUser);
          }
        }
      });
    }
  }

  isAuthenticated(): boolean {
    return this.currentUserSignal() !== null && !!this.getAccessToken();
  }

  getAccessToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getUserRole(): UserRole | null {
    return this.currentUserSignal()?.role ?? null;
  }

  getOrganizationType(): OrganizationType | null {
    return this.currentUserSignal()?.organizationType ?? null;
  }

  getCurrentOrganization(): OrganizationRecord | undefined {
    const orgId = this.currentUserSignal()?.organizationId;
    return orgId ? this.platformData.getOrganizationById(orgId) : undefined;
  }

  hasValidRoleAndOrg(): boolean {
    const user = this.currentUserSignal();
    if (!user) return false;
    return VALID_ROLES.includes(user.role) && VALID_ORG_TYPES.includes(user.organizationType);
  }

  getAccessBlockRoute(): string | null {
    const user = this.currentUserSignal();
    if (!user) return '/login';
    if (user.role === 'super-admin') return null;
    if (user.accountStatus === 'Pending') return '/pending-approval';
    if (user.accountStatus === 'Rejected') return '/rejected';
    if (user.accountStatus === 'Suspended' || user.accountStatus === 'Inactive') return '/suspended';
    return null;
  }

  getDashboardRoute(): string {
    return this.currentUserSignal()?.dashboardRoute ?? '/login';
  }

  getOrgConfig(): OrgDashboardConfig {
    const live = this.dashboardConfigSignal();
    if (live) {
      return live;
    }

    const user = this.currentUserSignal();
    if (user?.role === 'super-admin') {
      return {
        type: 'company',
        label: 'Platform Control',
        accentColor: '#6D28D9',
        logoInitials: 'MZ',
        navItems: ['Platform Overview'],
        stats: [],
        chartTitle: 'Platform Metrics',
        chartBars: [],
        activities: [],
      };
    }

    const orgType: OrganizationType = user?.organizationType ?? 'company';
    const instType = user?.institutionType;
    const subType = user?.subType;
    const baseLabel = orgType.charAt(0).toUpperCase() + orgType.slice(1);
    const label =
      orgType === 'education' && instType
        ? `Education • ${instType.charAt(0).toUpperCase() + instType.slice(1)}`
        : subType
          ? `${baseLabel} • ${subType}`
          : baseLabel;

    if (
      user &&
      this.getAccessToken() &&
      this.dashboardLoadedForUserId !== user.id &&
      !this.dashboardLoadPromise
    ) {
      void this.loadDashboardFromApi();
    }

    return {
      type: orgType,
      ...(instType ? { institutionType: instType } : {}),
      ...(subType ? { subType } : {}),
      label,
      accentColor: '#0077FF',
      logoInitials: (user?.organizationName || 'MZ').slice(0, 2).toUpperCase(),
      navItems: ['Overview'],
      stats: [],
      chartTitle: 'Organization Metrics',
      chartBars: [],
      activities: [],
    };
  }

  async loadDashboardFromApi(): Promise<void> {
    const token = this.getAccessToken();
    const user = this.currentUserSignal();
    if (!token || !user || user.role === 'super-admin') return;
    if (this.dashboardLoadedForUserId === user.id && this.dashboardConfigSignal()) return;
    if (this.dashboardLoadPromise) return this.dashboardLoadPromise;

    this.dashboardLoadPromise = (async () => {
    try {
      const res = await firstValueFrom(
        this.http.get<any>(`${API_BASE_URL}/dashboard`, {
          headers: new HttpHeaders({ Authorization: `Bearer ${token}` }),
        }),
      );

      const modules: string[] = res?.industryConfig?.availableModules ?? [];
      const stats = res?.stats ?? {};
      this.liveStatsSignal.set({
        totalUsers: Number(stats.totalUsers ?? 0),
        activeUsers: Number(stats.activeUsers ?? 0),
        branchesCount: Number(stats.branchesCount ?? 0),
        departmentsCount: Number(stats.departmentsCount ?? 0),
      });
      const orgType = this.mapOrgType(res?.organization?.industry);
      const instType = this.mapInstitutionType(res?.organization?.institutionType);

      this.dashboardConfigSignal.set({
        type: orgType,
        ...(instType ? { institutionType: instType } : {}),
        label: res?.educationContext?.institutionLabel
          ? `Education • ${res.educationContext.institutionLabel}`
          : res?.industryConfig?.label ?? 'Organization',
        accentColor: '#0077FF',
        logoInitials: (res?.organization?.name || user.organizationName || 'MZ')
          .slice(0, 2)
          .toUpperCase(),
        navItems: [
          'Overview',
          ...modules.map((m) => m.charAt(0).toUpperCase() + m.slice(1)),
        ],
        stats: [
          { label: 'Total Users', value: String(stats.totalUsers ?? 0), change: 'Live DB', tone: 'blue' },
          { label: 'Active Users', value: String(stats.activeUsers ?? 0), change: 'Active', tone: 'green' },
          { label: 'Branches', value: String(stats.branchesCount ?? 0), change: 'Locations', tone: 'purple' },
          { label: 'Departments', value: String(stats.departmentsCount ?? 0), change: 'Units', tone: 'cyan' },
        ],
        chartTitle: 'Live Organization Summary',
        chartBars: [
          { label: 'Users', value: Math.min(100, (stats.totalUsers ?? 0) * 10) },
          { label: 'Active', value: Math.min(100, (stats.activeUsers ?? 0) * 10) },
          { label: 'Branches', value: Math.min(100, (stats.branchesCount ?? 0) * 20) },
          { label: 'Depts', value: Math.min(100, (stats.departmentsCount ?? 0) * 20) },
        ],
        activities: [],
      });
    } catch {
      /* keep fallback config if request fails */
    } finally {
      this.dashboardLoadedForUserId = user.id;
      this.dashboardLoadPromise = null;
    }
    })();

    return this.dashboardLoadPromise;
  }

  getRememberedEmail(): string {
    if (typeof localStorage === 'undefined') return '';
    return localStorage.getItem(REMEMBER_EMAIL_KEY) ?? '';
  }

  async loginAsync(email: string, password: string, rememberMe: boolean): Promise<LoginResult> {
    try {
      const res = await firstValueFrom(
        this.http.post<BackendLoginResponse>(`${API_BASE_URL}/auth/login`, {
          email: email.trim(),
          password,
        }),
      );

      const safeUser = this.mapBackendUser(res.user);
      this.currentUserSignal.set(safeUser);

      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));
        if (rememberMe) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, safeUser.email);
        } else {
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      }

      const successMsg = `Signed in to ${safeUser.organizationName} as ${safeUser.roleLabel}.`;
      this.toast.success(successMsg, 'Login Successful');

      return {
        success: true,
        message: `${successMsg} Redirecting...`,
        user: safeUser,
      };
    } catch (err) {
      const result = this.handleLoginError(err, email.trim());
      if (result.blockedReason === 'email-unverified') {
        this.toast.info(result.message, 'Verification Required');
      } else if (result.blockedReason === 'pending' || result.blockedReason === 'inactive') {
        this.toast.warning(result.message, 'Account Notice');
      } else {
        this.toast.error(result.message, 'Login Failed');
      }
      return result;
    }
  }

  async registerOwnerAsync(payload: OwnerRegistrationPayload): Promise<{
    success: boolean;
    message: string;
    otpRequired?: boolean;
    organizationId?: string;
    organizationName?: string;
    ownerEmail?: string;
  }> {
    try {
      const res = await firstValueFrom(
        this.http.post<BackendSignupResponse>(`${API_BASE_URL}/auth/owner-signup`, {
          fullName: payload.fullName.trim(),
          email: payload.email.trim(),
          ...(payload.mobile?.trim() ? { mobile: payload.mobile.trim() } : {}),
          password: payload.password,
          organizationName: payload.organizationName.trim(),
          industry: payload.organizationType.toUpperCase(),
          ...(payload.organizationType === 'education'
            ? {
                institutionType:
                  payload.institutionType === 'coaching'
                    ? 'COACHING_INSTITUTE'
                    : (payload.institutionType ?? 'school').toUpperCase(),
              }
            : {}),
          ...(payload.subType?.trim() ? { subType: payload.subType.trim() } : {}),
          ...(payload.country?.trim() ? { country: payload.country.trim() } : {}),
          ...(payload.state?.trim() ? { state: payload.state.trim() } : {}),
          ...(payload.city?.trim() ? { city: payload.city.trim() } : {}),
          ...(payload.address?.trim() ? { address: payload.address.trim() } : {}),
        }),
      );

      this.toast.success(res.message, 'Registration Submitted');

      return {
        success: true,
        message: res.message,
        otpRequired: Boolean(res.otpRequired),
        organizationId: res.organization.orgCode || res.organization.id,
        organizationName: res.organization.name,
        ownerEmail: res.owner.email,
      };
    } catch (err) {
      const msg = this.extractErrorMessage(err, 'Registration failed. Please check your details.');
      this.toast.error(msg, 'Registration Failed');
      return { success: false, message: msg };
    }
  }

  async sendOtpAsync(email: string): Promise<{ success: boolean; message: string }> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ message: string }>(`${API_BASE_URL}/auth/send-otp`, { email: email.trim() }),
      );
      this.toast.success(res.message, 'OTP Sent');
      return { success: true, message: res.message };
    } catch (err) {
      const msg = this.extractErrorMessage(err, 'Unable to send OTP.');
      this.toast.error(msg, 'OTP Error');
      return { success: false, message: msg };
    }
  }

  async verifyOtpAsync(email: string, otp: string): Promise<{ success: boolean; message: string }> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ verified: boolean; message: string }>(`${API_BASE_URL}/auth/verify-otp`, {
          email: email.trim(),
          otp: otp.trim(),
        }),
      );
      this.toast.success(res.message, 'Email Verified');
      return { success: true, message: res.message };
    } catch (err) {
      const msg = this.extractErrorMessage(err, 'Invalid or expired OTP.');
      this.toast.error(msg, 'Verification Failed');
      return { success: false, message: msg };
    }
  }

  async requestPasswordResetAsync(email: string): Promise<{ found: boolean; message: string }> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ message: string }>(`${API_BASE_URL}/auth/forgot-password`, {
          email: email.trim(),
        }),
      );
      this.toast.success(res.message, 'Reset Instructions Sent');
      return { found: true, message: res.message };
    } catch (err) {
      const msg = this.extractErrorMessage(err, 'Could not process password reset request.');
      this.toast.error(msg, 'Request Failed');
      return {
        found: false,
        message: msg,
      };
    }
  }

  logout(): void {
    const token = this.getAccessToken();
    const refreshToken =
      typeof localStorage !== 'undefined' ? localStorage.getItem(REFRESH_TOKEN_KEY) : null;

    if (token) {
      void firstValueFrom(
        this.http.post(
          `${API_BASE_URL}/auth/logout`,
          { refreshToken },
          { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) },
        ),
      ).catch(() => undefined);
    }

    this.clearAuthStorage();
    this.toast.info('You have been logged out.', 'Signed Out');
    void this.router.navigate(['/login']);
  }

  handleSessionExpired(): void {
    const hadSession =
      this.currentUserSignal() !== null ||
      !!this.getAccessToken() ||
      (typeof localStorage !== 'undefined' && !!localStorage.getItem(REFRESH_TOKEN_KEY));

    this.clearAuthStorage();
    if (hadSession) {
      this.toast.warning('Your session has expired. Please login again.', 'Session Expired');
    }
    if (!this.router.url.startsWith('/login')) {
      void this.router.navigate(['/login']);
    }
  }

  applySwitchedSession(res: BackendLoginResponse): AuthUser {
    const authUser = this.mapBackendUser(res.user);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(authUser));
    }
    this.dashboardConfigSignal.set(null);
    this.dashboardLoadedForUserId = null;
    this.dashboardLoadPromise = null;
    this.currentUserSignal.set(authUser);
    return authUser;
  }

  private clearAuthStorage(): void {
    this.currentUserSignal.set(null);
    this.dashboardConfigSignal.set(null);
    this.dashboardLoadedForUserId = null;
    this.dashboardLoadPromise = null;
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      sessionStorage.removeItem(ACCESS_TOKEN_KEY);
      sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  }

  private mapBackendUser(backendUser: BackendLoginResponse['user']): AuthUser {
    const role = this.mapRole(backendUser.isSuperAdmin, backendUser.roles);
    const orgType = this.mapOrgType(backendUser.organization?.industry);
    const instType = this.mapInstitutionType(backendUser.organization?.institutionType);

    return {
      id: backendUser.id,
      email: backendUser.email,
      role,
      roleLabel: this.formatRoleLabel(role, backendUser.isSuperAdmin ? [] : backendUser.roles),
      name: backendUser.fullName,
      organizationId: backendUser.organization?.id ?? 'PLATFORM',
      organizationType: orgType,
      ...(instType ? { institutionType: instType } : {}),
      ...(backendUser.organization?.subType ? { subType: backendUser.organization.subType } : {}),
      organizationName: backendUser.organization?.name ?? 'ManageZio Platform',
      branchName: 'Main Branch',
      permissions: backendUser.permissions ?? [],
      accountStatus: 'Active',
      dashboardRoute: `/${role}/dashboard`,
    };
  }

  private mapRole(isSuperAdmin: boolean, roles: string[]): UserRole {
    if (isSuperAdmin) return 'super-admin';
    const normalized = (roles ?? []).map((r) => r.toLowerCase());
    if (normalized.includes('owner')) return 'owner';
    if (normalized.includes('admin') || normalized.includes('branch_admin')) return 'admin';
    const first = normalized[0] ?? 'employee';
    if (['manager', 'hr_manager', 'department_manager', 'supervisor'].includes(first)) return 'manager';
    if (['accountant', 'cashier', 'receptionist', 'compounder', 'staff', 'sales_executive', 'inventory_manager', 'purchase_manager'].includes(first)) return 'staff';
    if (['patient', 'customer'].includes(first)) return 'customer';
    if (['teacher', 'student', 'parent', 'employee'].includes(first)) return first as UserRole;
    return 'employee';
  }

  private mapOrgType(industry?: string | null): OrganizationType {
    const lower = (industry ?? 'company').toLowerCase();
    return VALID_ORG_TYPES.includes(lower as OrganizationType)
      ? (lower as OrganizationType)
      : 'company';
  }

  private mapInstitutionType(inst?: string | null): InstitutionType | undefined {
    if (!inst) return undefined;
    if (inst === 'COACHING_INSTITUTE') return 'coaching';
    const lower = inst.toLowerCase();
    return VALID_INSTITUTION_TYPES.includes(lower as InstitutionType)
      ? (lower as InstitutionType)
      : undefined;
  }

  private formatRoleLabel(role: UserRole, backendRoles: string[] = []): string {
    const raw = backendRoles[0]?.trim();
    const source = raw ? raw.toLowerCase().replace(/_/g, '-') : role;
    return source
      .split('-')
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(' ');
  }

  private handleLoginError(err: unknown, email: string): LoginResult {
    const message = this.extractErrorMessage(
      err,
      'Invalid email address or password. Please check your credentials and try again.',
    );
    const lower = message.toLowerCase();

    if (err instanceof HttpErrorResponse && err.status === 403) {
      if (err.error?.code === 'EMAIL_NOT_VERIFIED') {
        return { success: false, blockedReason: 'email-unverified', message };
      }
      if (lower.includes('awaiting super admin approval') || lower.includes('pending')) {
        this.saveStatusContext({ organizationName: 'Your Organization', email });
        return { success: false, blockedReason: 'pending', message };
      }
      if (lower.includes('rejected')) {
        this.saveStatusContext({
          organizationName: 'Your Organization',
          email,
          rejectionReason: message,
        });
        return { success: false, blockedReason: 'rejected', rejectionReason: message, message };
      }
      if (lower.includes('suspended')) {
        this.saveStatusContext({ organizationName: 'Your Organization', email });
        return { success: false, blockedReason: 'suspended', message };
      }
      if (lower.includes('inactive') || lower.includes('deactivated')) {
        this.saveStatusContext({ organizationName: 'Your Organization', email });
        return { success: false, blockedReason: 'inactive', message };
      }
    }

    return { success: false, message };
  }

  private extractErrorMessage(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const msg = err.error?.message;
      if (Array.isArray(msg)) return msg.join(', ');
      if (typeof msg === 'string' && msg.trim()) return msg;
    }
    return fallback;
  }

  private saveStatusContext(ctx: StatusContext): void {
    this.statusContextSignal.set(ctx);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STATUS_CONTEXT_KEY, JSON.stringify(ctx));
    }
  }

  private loadStatusContext(): StatusContext | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(STATUS_CONTEXT_KEY);
      return raw ? (JSON.parse(raw) as StatusContext) : null;
    } catch {
      return null;
    }
  }

  private loadStoredUser(): AuthUser | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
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
