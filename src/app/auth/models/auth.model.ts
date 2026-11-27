export type UserRole =
  | 'super-admin'
  | 'owner'
  | 'admin'
  | 'manager'
  | 'employee'
  | 'teacher'
  | 'student'
  | 'parent'
  | 'staff'
  | 'customer';

export type OrganizationType =
  | 'company'
  | 'shop'
  | 'school'
  | 'college'
  | 'coaching'
  | 'factory'
  | 'hospital'
  | 'other';

export interface MockUser {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  roleLabel: string;
  name: string;
  organizationType: OrganizationType;
  organizationName: string;
  branchName: string;
  permissions: string[];
  dashboardRoute: string;
}

export type AuthUser = Omit<MockUser, 'password'>;

export interface LoginResult {
  success: boolean;
  message: string;
  user?: AuthUser;
}

export interface OrgStatCard {
  label: string;
  value: string;
  change: string;
  tone: 'blue' | 'green' | 'purple' | 'orange' | 'cyan';
}

export interface OrgActivity {
  title: string;
  time: string;
  actor: string;
}

export interface OrgDashboardConfig {
  type: OrganizationType;
  label: string;
  accentColor: string;
  logoInitials: string;
  navItems: string[];
  stats: OrgStatCard[];
  chartTitle: string;
  chartBars: { label: string; value: number }[];
  activities: OrgActivity[];
}
