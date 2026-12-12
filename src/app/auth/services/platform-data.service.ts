import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api-endpoints';
import { ToastService } from '../../shared/services/toast.service';
import {
  AccountStatus,
  InstitutionType,
  MockUser,
  OrganizationRecord,
  OrganizationStatus,
  OrganizationType,
  UserRole,
} from '../models/auth.model';

const ACCESS_TOKEN_KEY = 'managezio_access_token';
const ORGS_STORAGE_KEY = 'managezio_mock_organizations_v2';
const USERS_STORAGE_KEY = 'managezio_mock_users_v2';

export interface OwnerRegistrationPayload {
  fullName: string;
  email: string;
  mobile?: string;
  password: string;
  organizationName: string;
  organizationType: OrganizationType;
  institutionType?: InstitutionType;
  subType?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
}

export interface CreateInternalUserPayload {
  fullName: string;
  email: string;
  mobile: string;
  role: UserRole;
  roleLabel: string;
  branchName: string;
  departmentOrClass: string;
  permissions: string[];
  temporaryPassword: string;
  accountStatus: 'Active' | 'Inactive';
}

export interface SuperAdminStats {
  totalOrganizations: number;
  pendingOrganizations: number;
  approvedOrganizations: number;
  rejectedOrganizations: number;
  suspendedOrganizations: number;
  totalUsers: number;
  educationOrganizations: number;
}

export interface SuperAdminOwnerItem {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  mobile?: string | null;
  status: string;
  organizationId: string;
  organizationName: string;
  industry: string;
  institutionType?: string | null;
  organizationStatus: string;
}

export interface SuperAdminPlatformUserItem {
  id: string;
  fullName: string;
  email: string;
  mobile?: string | null;
  status: string;
  isSuperAdmin: boolean;
  emailVerified: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  isOwner: boolean;
  roles: string[];
  primaryRole: string;
  organizationId?: string | null;
  orgCode?: string | null;
  organizationName: string;
  industry?: string | null;
  institutionType?: string | null;
  subType?: string | null;
  organizationStatus?: string | null;
  branchName?: string | null;
  departmentName?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
}

export interface SuperAdminPlatformUsersResponse {
  total: number;
  filteredCount: number;
  users: SuperAdminPlatformUserItem[];
  facets: {
    roles: string[];
    industries: string[];
    organizations: Array<{ id: string; name: string }>;
  };
}

export interface AuditLogItem {
  id: string;
  action: string;
  resource: string;
  resourceId?: string | null;
  createdAt: string;
  actor?: { fullName?: string; email?: string } | null;
  organization?: { name?: string } | null;
}

export interface OrgUserItem {
  userId: string;
  membershipId: string;
  fullName: string;
  email: string;
  mobileNumber?: string | null;
  accountStatus: string;
  isOwner: boolean;
  branch?: { id: string; name: string; code?: string | null } | null;
  department?: { id: string; name: string } | null;
  roles: string[];
}

export interface OrgBranchItem {
  id: string;
  name: string;
  code?: string | null;
  address?: string | null;
  isMain: boolean;
  isActive: boolean;
}

export interface OrgDepartmentItem {
  id: string;
  name: string;
  description?: string | null;
  branchId?: string | null;
  branch?: { id: string; name: string } | null;
  isActive: boolean;
}

export interface OrgRoleItem {
  id: string;
  key: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  organizationId?: string | null;
  permissions: string[];
}

interface BackendOrganizationItem {
  id: string;
  orgCode: string;
  name: string;
  industry: string;
  institutionType?: string | null;
  subType?: string | null;
  country: string;
  state: string;
  city: string;
  address: string;
  status: string;
  rejectionReason?: string | null;
  createdAt: string;
  _count?: {
    memberships?: number;
    branches?: number;
    departments?: number;
  };
  memberships?: Array<{
    user: {
      id: string;
      fullName: string;
      email: string;
      mobile?: string | null;
    };
  }>;
}

@Injectable({ providedIn: 'root' })
export class PlatformDataService {
  private readonly organizationsSignal = signal<OrganizationRecord[]>([]);
  private readonly usersSignal = signal<MockUser[]>([]);
  private readonly superAdminStatsSignal = signal<SuperAdminStats>({
    totalOrganizations: 0,
    pendingOrganizations: 0,
    approvedOrganizations: 0,
    rejectedOrganizations: 0,
    suspendedOrganizations: 0,
    totalUsers: 0,
    educationOrganizations: 0,
  });
  private readonly ownersSignal = signal<SuperAdminOwnerItem[]>([]);
  private readonly platformUsersSignal = signal<SuperAdminPlatformUserItem[]>([]);
  private readonly platformUsersFacetsSignal = signal<{
    roles: string[];
    industries: string[];
    organizations: Array<{ id: string; name: string }>;
  }>({ roles: [], industries: [], organizations: [] });
  private readonly auditLogsSignal = signal<AuditLogItem[]>([]);
  private readonly permissionsSignal = signal<
    Array<{ id: string; key: string; module: string; description?: string | null }>
  >([]);
  private readonly orgUsersSignal = signal<OrgUserItem[]>([]);
  private readonly orgBranchesSignal = signal<OrgBranchItem[]>([]);
  private readonly orgDepartmentsSignal = signal<OrgDepartmentItem[]>([]);
  private readonly orgRolesSignal = signal<OrgRoleItem[]>([]);
  private readonly currentOrgProfileSignal = signal<OrganizationRecord | null>(null);

  readonly organizations = this.organizationsSignal.asReadonly();
  readonly users = this.usersSignal.asReadonly();
  readonly superAdminStats = this.superAdminStatsSignal.asReadonly();
  readonly owners = this.ownersSignal.asReadonly();
  readonly platformUsers = this.platformUsersSignal.asReadonly();
  readonly platformUsersFacets = this.platformUsersFacetsSignal.asReadonly();
  readonly auditLogs = this.auditLogsSignal.asReadonly();
  readonly permissions = this.permissionsSignal.asReadonly();
  readonly orgUsers = this.orgUsersSignal.asReadonly();
  readonly orgBranches = this.orgBranchesSignal.asReadonly();
  readonly orgDepartments = this.orgDepartmentsSignal.asReadonly();
  readonly orgRoles = this.orgRolesSignal.asReadonly();
  readonly currentOrgProfile = this.currentOrgProfileSignal.asReadonly();

  constructor(
    private readonly http: HttpClient,
    private readonly toast: ToastService,
  ) {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(ORGS_STORAGE_KEY);
      localStorage.removeItem(USERS_STORAGE_KEY);
    }
  }

  private authHeaders(): HttpHeaders {
    const token =
      typeof localStorage !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null;
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  private extractErr(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const msg = err.error?.message;
      if (Array.isArray(msg)) return msg.join(', ');
      if (typeof msg === 'string' && msg.trim()) return msg;
    }
    return fallback;
  }

  async loadOrganizationsFromApi(): Promise<void> {
    try {
      const items = await firstValueFrom(
        this.http.get<BackendOrganizationItem[]>(`${API_BASE_URL}/super-admin/organizations`, {
          headers: this.authHeaders(),
        }),
      );
      this.organizationsSignal.set(items.map((item) => this.mapOrganization(item)));
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load organizations from server.'));
    }
  }

  async loadOrganizationDetailApi(orgId: string): Promise<{
    organization: OrganizationRecord | null;
    users: OrgUserItem[];
  }> {
    try {
      const res = await firstValueFrom(
        this.http.get<any>(`${API_BASE_URL}/super-admin/organizations/${orgId}`, {
          headers: this.authHeaders(),
        }),
      );
      const organization = this.mapOrganization({
        ...res,
        memberships: (res?.memberships ?? []).filter((m: any) => m.isOwner),
      });
      organization.branches = (res?.branches ?? []).map((b: any) => b.name);
      organization.departments = (res?.departments ?? []).map((d: any) => d.name);

      const users: OrgUserItem[] = (res?.memberships ?? []).map((m: any) => ({
        userId: m.user?.id ?? m.userId,
        membershipId: m.id,
        fullName: m.user?.fullName ?? 'User',
        email: m.user?.email ?? '',
        mobileNumber: m.user?.mobile ?? null,
        accountStatus: m.user?.status ?? m.status ?? 'ACTIVE',
        isOwner: Boolean(m.isOwner),
        branch: m.branch ?? null,
        department: m.department ?? null,
        roles: (m.userRoles ?? []).map((ur: any) => ur.role?.key).filter(Boolean),
      }));

      return { organization, users };
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load organization details.'));
      return { organization: null, users: [] };
    }
  }

  async loadSuperAdminDashboardApi(): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.get<any>(`${API_BASE_URL}/super-admin/dashboard`, {
          headers: this.authHeaders(),
        }),
      );
      const summary = res?.summary ?? res ?? {};
      this.superAdminStatsSignal.set({
        totalOrganizations: Number(summary.totalOrganizations ?? 0),
        pendingOrganizations: Number(summary.pendingOrganizations ?? 0),
        approvedOrganizations: Number(summary.approvedOrganizations ?? 0),
        rejectedOrganizations: Number(summary.rejectedOrganizations ?? 0),
        suspendedOrganizations: Number(summary.suspendedOrganizations ?? 0),
        totalUsers: Number(summary.totalUsers ?? 0),
        educationOrganizations: Number(summary.educationOrganizations ?? 0),
      });
    } catch {
      /* ignore if unauthenticated */
    }
  }


  async loadOwnersFromApi(): Promise<void> {
    try {
      const items = await firstValueFrom(
        this.http.get<any[]>(`${API_BASE_URL}/super-admin/owners`, {
          headers: this.authHeaders(),
        }),
      );
      this.ownersSignal.set(
        items.map((m) => ({
          id: m.id,
          userId: m.user?.id ?? '',
          fullName: m.user?.fullName ?? 'Owner',
          email: m.user?.email ?? '',
          mobile: m.user?.mobile ?? null,
          status: m.user?.status ?? 'ACTIVE',
          organizationId: m.organization?.id ?? '',
          organizationName: m.organization?.name ?? 'Organization',
          industry: m.organization?.industry ?? 'COMPANY',
          institutionType: m.organization?.institutionType ?? null,
          organizationStatus: m.organization?.status ?? 'PENDING_APPROVAL',
        })),
      );
    } catch {
      /* ignore if unauthenticated */
    }
  }

  async loadAllPlatformUsersFromApi(): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.get<SuperAdminPlatformUsersResponse>(`${API_BASE_URL}/super-admin/users`, {
          headers: this.authHeaders(),
        }),
      );
      this.platformUsersSignal.set(res?.users ?? []);
      this.platformUsersFacetsSignal.set(
        res?.facets ?? { roles: [], industries: [], organizations: [] },
      );
    } catch {
      /* ignore if unauthenticated */
    }
  }


  async loadAuditLogsFromApi(): Promise<void> {
    try {
      const items = await firstValueFrom(
        this.http.get<AuditLogItem[]>(`${API_BASE_URL}/audit-logs`, {
          headers: this.authHeaders(),
        }),
      );
      this.auditLogsSignal.set(items);
    } catch {
      /* ignore if unauthenticated */
    }
  }


  async loadPermissionsFromApi(): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.get<{
          permissions: Array<{ id: string; key: string; module: string; description?: string | null }>;
        }>(`${API_BASE_URL}/permissions`, {
          headers: this.authHeaders(),
        }),
      );
      this.permissionsSignal.set(res?.permissions ?? []);
    } catch {
      /* ignore if unauthenticated */
    }
  }


  // ── Owner / Tenant Live APIs ──────────────────────────────────────────────

  async loadOrgUsersApi(): Promise<void> {
    try {
      const items = await firstValueFrom(
        this.http.get<OrgUserItem[]>(`${API_BASE_URL}/users`, {
          headers: this.authHeaders(),
        }),
      );
      this.orgUsersSignal.set(items ?? []);
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load organization users.'));
    }
  }

  async createOrgUserApi(payload: {
    fullName: string;
    email: string;
    mobileNumber: string;
    roleKeys: string[];
    temporaryPassword: string;
    branchId?: string;
    departmentId?: string;
    accountStatus?: 'ACTIVE' | 'INACTIVE';
  }): Promise<{ success: boolean; message: string }> {
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/users`, payload, {
          headers: this.authHeaders(),
        }),
      );
      this.toast.success(`Account created for ${payload.fullName}.`, 'User Created');
      await this.loadOrgUsersApi();
      return { success: true, message: 'User created successfully.' };
    } catch (err) {
      const msg = this.extractErr(err, 'Failed to create user.');
      this.toast.error(msg, 'Creation Failed');
      return { success: false, message: msg };
    }
  }

  async toggleOrgUserStatusApi(userId: string, activate: boolean): Promise<void> {
    const action = activate ? 'activate' : 'deactivate';
    try {
      await firstValueFrom(
        this.http.patch(
          `${API_BASE_URL}/users/${userId}/${action}`,
          {},
          { headers: this.authHeaders() },
        ),
      );
      this.toast.success(
        activate ? 'User activated.' : 'User deactivated.',
        'Status Updated',
      );
      await this.loadOrgUsersApi();
    } catch (err) {
      this.toast.error(this.extractErr(err, `Failed to ${action} user.`));
    }
  }

  async assignUserRolesApi(userId: string, roleKeys: string[]): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.put(
          `${API_BASE_URL}/users/${userId}/roles`,
          { roleKeys },
          { headers: this.authHeaders() },
        ),
      );
      this.toast.success('User roles updated.', 'Roles Updated');
      await this.loadOrgUsersApi();
      return true;
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to update user roles.'));
      return false;
    }
  }

  async loadOrgRolesApi(): Promise<void> {
    try {
      const items = await firstValueFrom(
        this.http.get<OrgRoleItem[]>(`${API_BASE_URL}/roles`, {
          headers: this.authHeaders(),
        }),
      );
      this.orgRolesSignal.set(items ?? []);
    } catch {
      /* ignore if unauthenticated */
    }
  }


  async createOrgRoleApi(payload: {
    key: string;
    name: string;
    description?: string;
  }): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/roles`, payload, {
          headers: this.authHeaders(),
        }),
      );
      this.toast.success(`Custom role "${payload.name}" created.`, 'Role Created');
      await this.loadOrgRolesApi();
      return true;
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to create role.'));
      return false;
    }
  }

  async assignRolePermissionsApi(roleId: string, permissionKeys: string[]): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.put(
          `${API_BASE_URL}/roles/${roleId}/permissions`,
          { permissionKeys },
          { headers: this.authHeaders() },
        ),
      );
      this.toast.success('Role permissions updated.', 'Permissions Saved');
      await this.loadOrgRolesApi();
      return true;
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to update role permissions.'));
      return false;
    }
  }

  async loadBranchesApi(): Promise<void> {
    try {
      const items = await firstValueFrom(
        this.http.get<OrgBranchItem[]>(`${API_BASE_URL}/branches`, {
          headers: this.authHeaders(),
        }),
      );
      this.orgBranchesSignal.set(items ?? []);
    } catch {
      /* ignore if unauthenticated */
    }
  }


  async createBranchApi(payload: {
    name: string;
    code?: string;
    address?: string;
  }): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/branches`, payload, {
          headers: this.authHeaders(),
        }),
      );
      this.toast.success(`Branch "${payload.name}" created.`, 'Branch Added');
      await this.loadBranchesApi();
      return true;
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to create branch.'));
      return false;
    }
  }

  async deleteBranchApi(id: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.delete(`${API_BASE_URL}/branches/${id}`, {
          headers: this.authHeaders(),
        }),
      );
      this.toast.info('Branch removed.', 'Branch Deleted');
      await this.loadBranchesApi();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to delete branch.'));
    }
  }

  async loadDepartmentsApi(): Promise<void> {
    try {
      const items = await firstValueFrom(
        this.http.get<OrgDepartmentItem[]>(`${API_BASE_URL}/departments`, {
          headers: this.authHeaders(),
        }),
      );
      this.orgDepartmentsSignal.set(items ?? []);
    } catch {
      /* ignore if unauthenticated */
    }
  }


  async createDepartmentApi(payload: {
    name: string;
    description?: string;
    branchId?: string;
  }): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/departments`, payload, {
          headers: this.authHeaders(),
        }),
      );
      this.toast.success(`Department "${payload.name}" created.`, 'Department Added');
      await this.loadDepartmentsApi();
      return true;
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to create department.'));
      return false;
    }
  }

  async deleteDepartmentApi(id: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.delete(`${API_BASE_URL}/departments/${id}`, {
          headers: this.authHeaders(),
        }),
      );
      this.toast.info('Department removed.', 'Department Deleted');
      await this.loadDepartmentsApi();
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to delete department.'));
    }
  }

  async loadOwnerProfileApi(): Promise<OrganizationRecord | null> {
    try {
      const item = await firstValueFrom(
        this.http.get<BackendOrganizationItem>(`${API_BASE_URL}/owner/organization`, {
          headers: this.authHeaders(),
        }),
      );
      const mapped = this.mapOrganization(item);
      this.currentOrgProfileSignal.set(mapped);
      return mapped;
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to load organization profile.'));
      return null;
    }
  }

  async updateOwnerProfileApi(
    updates: Pick<OrganizationRecord, 'country' | 'state' | 'city' | 'address'> & {
      ownerName?: string;
    },
  ): Promise<boolean> {
    try {
      const item = await firstValueFrom(
        this.http.patch<BackendOrganizationItem>(`${API_BASE_URL}/owner/organization`, updates, {
          headers: this.authHeaders(),
        }),
      );
      this.currentOrgProfileSignal.set(this.mapOrganization(item));
      this.toast.success('Profile updated successfully.', 'Profile Saved');
      return true;
    } catch (err) {
      this.toast.error(this.extractErr(err, 'Failed to update profile.'));
      return false;
    }
  }

  getOrganizationById(orgId: string): OrganizationRecord | undefined {
    return this.organizationsSignal().find((o) => o.id === orgId);
  }

  getUsersForOrganization(orgId: string): MockUser[] {
    return this.usersSignal().filter((u) => u.organizationId === orgId);
  }

  findUserByEmail(email: string): MockUser | undefined {
    const normalized = email.trim().toLowerCase();
    return this.usersSignal().find((u) => u.email.toLowerCase() === normalized);
  }

  approveOrganization(orgId: string): void {
    const org = this.getOrganizationById(orgId);
    void firstValueFrom(
      this.http.patch(
        `${API_BASE_URL}/super-admin/organizations/${orgId}/approve`,
        {},
        { headers: this.authHeaders() },
      ),
    )
      .then(() => {
        this.updateOrganizationStatus(orgId, 'Approved', 'Active');
        this.toast.success(`Approved "${org?.name ?? 'organization'}".`, 'Organization Approved');
        void this.loadSuperAdminDashboardApi();
      })
      .catch((err) => {
        this.toast.error(this.extractErr(err, 'Could not approve organization.'));
      });
  }

  rejectOrganization(orgId: string, reason: string): void {
    const org = this.getOrganizationById(orgId);
    const cleanReason = reason.trim() || 'Registration did not meet platform verification criteria.';
    void firstValueFrom(
      this.http.patch(
        `${API_BASE_URL}/super-admin/organizations/${orgId}/reject`,
        { reason: cleanReason },
        { headers: this.authHeaders() },
      ),
    )
      .then(() => {
        this.organizationsSignal.update((list) =>
          list.map((o) =>
            o.id === orgId
              ? { ...o, status: 'Rejected' as OrganizationStatus, rejectionReason: cleanReason }
              : o,
          ),
        );
        this.toast.warning(`Rejected "${org?.name ?? 'organization'}".`, 'Organization Rejected');
        void this.loadSuperAdminDashboardApi();
      })
      .catch((err) => {
        this.toast.error(this.extractErr(err, 'Could not reject organization.'));
      });
  }

  suspendOrganization(orgId: string): void {
    const org = this.getOrganizationById(orgId);
    void firstValueFrom(
      this.http.patch(
        `${API_BASE_URL}/super-admin/organizations/${orgId}/suspend`,
        {},
        { headers: this.authHeaders() },
      ),
    )
      .then(() => {
        this.updateOrganizationStatus(orgId, 'Suspended', 'Suspended');
        this.toast.warning(`Suspended "${org?.name ?? 'organization'}".`, 'Organization Suspended');
        void this.loadSuperAdminDashboardApi();
      })
      .catch((err) => {
        this.toast.error(this.extractErr(err, 'Could not suspend organization.'));
      });
  }

  activateOrganization(orgId: string): void {
    const org = this.getOrganizationById(orgId);
    void firstValueFrom(
      this.http.patch(
        `${API_BASE_URL}/super-admin/organizations/${orgId}/activate`,
        {},
        { headers: this.authHeaders() },
      ),
    )
      .then(() => {
        this.updateOrganizationStatus(orgId, 'Approved', 'Active');
        this.toast.success(`Activated "${org?.name ?? 'organization'}".`, 'Organization Activated');
        void this.loadSuperAdminDashboardApi();
      })
      .catch((err) => {
        this.toast.error(this.extractErr(err, 'Could not activate organization.'));
      });
  }

  createInternalUser(
    org: OrganizationRecord,
    payload: CreateInternalUserPayload,
  ): { success: boolean; message: string; user?: MockUser } {
    if (this.findUserByEmail(payload.email)) {
      const msg = 'A user with this email already exists in the platform.';
      this.toast.error(msg);
      return { success: false, message: msg };
    }

    const newUser: MockUser = {
      id: `usr-int-${Date.now()}`,
      email: payload.email.trim(),
      password: payload.temporaryPassword,
      mobile: payload.mobile.trim(),
      role: payload.role,
      roleLabel: payload.roleLabel,
      name: payload.fullName.trim(),
      organizationId: org.id,
      organizationType: org.organizationType,
      ...(org.institutionType ? { institutionType: org.institutionType } : {}),
      organizationName: org.name,
      branchName: payload.branchName || org.branches[0] || 'Main Branch',
      departmentOrClass: payload.departmentOrClass.trim(),
      permissions: payload.permissions.length ? payload.permissions : [`${payload.role}:dashboard`],
      accountStatus: payload.accountStatus,
      dashboardRoute: `/${payload.role}/dashboard`,
    };

    void firstValueFrom(
      this.http.post(
        `${API_BASE_URL}/users`,
        {
          fullName: payload.fullName.trim(),
          email: payload.email.trim(),
          mobileNumber: payload.mobile.trim(),
          roleKeys: [payload.role.toUpperCase()],
          temporaryPassword: payload.temporaryPassword,
          accountStatus: payload.accountStatus === 'Active' ? 'ACTIVE' : 'INACTIVE',
        },
        { headers: this.authHeaders() },
      ),
    )
      .then(() => {
        this.usersSignal.update((list) => [newUser, ...list]);
        this.toast.success(`${payload.roleLabel} account created for ${newUser.name}.`, 'User Created');
      })
      .catch((err) => {
        this.toast.error(this.extractErr(err, 'Failed to create user.'));
      });

    return {
      success: true,
      message: `${payload.roleLabel} account creation submitted for ${newUser.name}.`,
      user: newUser,
    };
  }

  toggleUserAccountStatus(userId: string): void {
    this.usersSignal.update((list) =>
      list.map((u) => {
        if (u.id !== userId) return u;
        const nextStatus: AccountStatus = u.accountStatus === 'Active' ? 'Inactive' : 'Active';
        return { ...u, accountStatus: nextStatus };
      }),
    );
  }

  addBranch(orgId: string, branchName: string): void {
    const clean = branchName.trim();
    if (!clean) return;
    this.organizationsSignal.update((list) =>
      list.map((o) =>
        o.id === orgId && !o.branches.includes(clean) ? { ...o, branches: [...o.branches, clean] } : o,
      ),
    );
  }

  addDepartment(orgId: string, deptName: string): void {
    const clean = deptName.trim();
    if (!clean) return;
    this.organizationsSignal.update((list) =>
      list.map((o) =>
        o.id === orgId && !o.departments.includes(clean) ? { ...o, departments: [...o.departments, clean] } : o,
      ),
    );
  }

  updateOrganizationProfile(
    orgId: string,
    updates: Pick<OrganizationRecord, 'name' | 'country' | 'state' | 'city' | 'address'>,
  ): void {
    this.organizationsSignal.update((list) =>
      list.map((o) => (o.id === orgId ? { ...o, ...updates } : o)),
    );
  }

  private updateOrganizationStatus(
    orgId: string,
    orgStatus: OrganizationStatus,
    userStatus: AccountStatus,
  ): void {
    this.organizationsSignal.update((list) =>
      list.map((o) => (o.id === orgId ? { ...o, status: orgStatus, rejectionReason: undefined } : o)),
    );
    this.usersSignal.update((list) =>
      list.map((u) => (u.organizationId === orgId ? { ...u, accountStatus: userStatus } : u)),
    );
  }

  private mapOrganization(item: BackendOrganizationItem): OrganizationRecord {
    const owner = item.memberships?.[0]?.user;
    const statusMap: Record<string, OrganizationStatus> = {
      PENDING_APPROVAL: 'Pending',
      APPROVED: 'Approved',
      REJECTED: 'Rejected',
      SUSPENDED: 'Suspended',
    };
    const instMap: Record<string, InstitutionType> = {
      SCHOOL: 'school',
      COLLEGE: 'college',
      COACHING_INSTITUTE: 'coaching',
    };

    return {
      id: item.id,
      name: item.name,
      organizationType: item.industry.toLowerCase() as OrganizationType,
      ...(item.institutionType ? { institutionType: instMap[item.institutionType] } : {}),
      ...(item.subType ? { subType: item.subType } : {}),
      ownerId: owner?.id ?? '',
      ownerName: owner?.fullName ?? 'Owner',
      ownerEmail: owner?.email ?? '',
      ownerMobile: owner?.mobile ?? '',
      country: item.country,
      state: item.state,
      city: item.city,
      address: item.address,
      registrationDate: item.createdAt.slice(0, 10),
      status: statusMap[item.status] ?? 'Pending',
      ...(item.rejectionReason ? { rejectionReason: item.rejectionReason } : {}),
      branches: [],
      departments: [],
    };
  }
}
