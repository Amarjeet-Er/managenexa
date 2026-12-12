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
  | 'business'
  | 'education'
  | 'factory'
  | 'hospital'
  | 'other';

export type InstitutionType = 'school' | 'college' | 'coaching';

export type OrganizationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Suspended';
export type AccountStatus = 'Active' | 'Pending' | 'Rejected' | 'Suspended' | 'Inactive';

export interface OrganizationRecord {
  id: string;
  name: string;
  organizationType: OrganizationType;
  institutionType?: InstitutionType;
  subType?: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  ownerMobile: string;
  country: string;
  state: string;
  city: string;
  address: string;
  registrationDate: string;
  status: OrganizationStatus;
  rejectionReason?: string;
  branches: string[];
  departments: string[];
}

export interface MockUser {
  id: string;
  email: string;
  password: string;
  mobile?: string;
  role: UserRole;
  roleLabel: string;
  name: string;
  organizationId: string;
  organizationType: OrganizationType;
  institutionType?: InstitutionType;
  subType?: string;
  organizationName: string;
  branchName: string;
  departmentOrClass?: string;
  permissions: string[];
  accountStatus: AccountStatus;
  dashboardRoute: string;
}

export type AuthUser = Omit<MockUser, 'password'>;

export interface LoginResult {
  success: boolean;
  message: string;
  blockedReason?: 'pending' | 'rejected' | 'suspended' | 'inactive' | 'email-unverified';
  rejectionReason?: string;
  organizationName?: string;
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
  institutionType?: InstitutionType;
  subType?: string;
  label: string;
  accentColor: string;
  logoInitials: string;
  navItems: string[];
  stats: OrgStatCard[];
  chartTitle: string;
  chartBars: { label: string; value: number }[];
  activities: OrgActivity[];
}
