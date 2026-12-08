import { AuthUser } from '../auth/models/auth.model';

export interface OperationsSidebarLink {
  label: string;
  route: string;
  industries?: string[];
  group?: string;
}

export function getOperationsSidebarLinks(user: AuthUser): OperationsSidebarLink[] {
  const base = `/${user.role}`;
  if (user.organizationType === 'factory') {
    return [
      { label: 'Dashboard', route: `${base}/dashboard` },
      { label: 'Shifts & Lines', route: `${base}/ops/shifts`, group: 'Plant & Production' },
      { label: 'Production Batches', route: `${base}/ops/production`, group: 'Plant & Production' },
      { label: 'Raw Material & Stock', route: `${base}/ops/inventory`, group: 'Plant & Production' },
      { label: 'Worker Tasks & Safety', route: `${base}/ops/tasks`, group: 'Workforce & Ledger' },
      { label: 'Plant Expenses', route: `${base}/ops/expenses`, group: 'Workforce & Ledger' },
      { label: 'Notices & Circulars', route: `${base}/ops/notices`, group: 'Workforce & Ledger' },
    ];
  }

  return [
    { label: 'Dashboard', route: `${base}/dashboard` },
    { label: 'Tasks & Work Items', route: `${base}/ops/tasks`, group: 'Operations' },
    { label: 'Schedules & Events', route: `${base}/ops/shifts`, group: 'Operations' },
    { label: 'Resources & Stock', route: `${base}/ops/inventory`, group: 'Operations' },
    { label: 'Expenses & Budget', route: `${base}/ops/expenses`, group: 'Finance & Notices' },
    { label: 'Notices & Circulars', route: `${base}/ops/notices`, group: 'Finance & Notices' },
  ];
}
