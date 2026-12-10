import { AuthUser } from '../auth/models/auth.model';

export interface HospitalSidebarLink {
  label: string;
  route: string;
  industries?: string[];
  group?: string;
}

export function getHospitalSidebarLinks(user: AuthUser): HospitalSidebarLink[] {
  const base = `/${user.role}`;
  const label = (user.roleLabel || '').toUpperCase().replace(/\s+/g, '_');

  const allLinks: Record<string, HospitalSidebarLink> = {
    patients: { label: 'Patients & MRN', route: `${base}/hospital/patients`, group: 'Patient Care & OPD' },
    appointments: { label: 'Appointments & Queue', route: `${base}/hospital/appointments`, group: 'Patient Care & OPD' },
    clinical: { label: 'OPD / Emergency / ICU', route: `${base}/hospital/clinical`, group: 'Patient Care & OPD' },
    ipd: { label: 'IPD & Wards', route: `${base}/hospital/ipd`, group: 'IPD & Surgery' },
    ot: { label: 'Operation Theatre', route: `${base}/hospital/ot`, group: 'IPD & Surgery' },
    pharmacy: { label: 'Pharmacy (FEFO)', route: `${base}/hospital/pharmacy`, group: 'Pharmacy & Lab' },
    diagnostics: { label: 'Lab & Radiology', route: `${base}/hospital/diagnostics`, group: 'Pharmacy & Lab' },
    support: { label: 'Blood Bank & Ops', route: `${base}/hospital/support`, group: 'Pharmacy & Lab' },
    billing: { label: 'Billing & TPA', route: `${base}/hospital/billing`, group: 'Billing & Finance' },
  };

  if (label === 'DOCTOR') {
    return [
      { label: 'Dashboard', route: `${base}/dashboard` },
      { label: 'My Hospitals', route: `${base}/doctor/hospitals`, group: 'Hospital & Care' },
      { label: 'My Patients', route: `${base}/doctor/patients`, group: 'Hospital & Care' },
      { label: 'Appointments', route: `${base}/doctor/appointments`, group: 'Hospital & Care' },
      { label: 'OPD Management', route: `${base}/doctor/opd`, group: 'Clinical & Wards' },
      { label: 'IPD Management', route: `${base}/doctor/ipd`, group: 'Clinical & Wards' },
      { label: 'Consultations', route: `${base}/doctor/consultations`, group: 'Clinical & Wards' },
      { label: 'Prescriptions', route: `${base}/doctor/prescriptions`, group: 'Clinical & Wards' },
      { label: 'Medical Records', route: `${base}/doctor/medical-records`, group: 'Diagnostics & Records' },
      { label: 'Lab Reports', route: `${base}/doctor/lab-reports`, group: 'Diagnostics & Records' },
      { label: 'Referrals', route: `${base}/doctor/referrals`, group: 'Care Coordination' },
      { label: 'Follow-ups', route: `${base}/doctor/follow-ups`, group: 'Care Coordination' },
      { label: 'Duty Schedule', route: `${base}/doctor/duty-schedule`, group: 'Schedule & Leave' },
      { label: 'Leave Management', route: `${base}/doctor/leaves`, group: 'Schedule & Leave' },
      { label: 'Notifications', route: `${base}/doctor/notifications`, group: 'Reports & Account' },
      { label: 'My Payroll & Slips', route: `${base}/doctor/my-payroll`, group: 'Reports & Account' },
      { label: 'Reports', route: `${base}/doctor/reports`, group: 'Reports & Account' },
      { label: 'My Profile', route: `${base}/doctor/profile`, group: 'Reports & Account' },
      { label: 'Settings', route: `${base}/doctor/settings`, group: 'Reports & Account' },
    ];
  }

  if (label === 'NURSE') {
    return [
      { label: 'Dashboard', route: `${base}/dashboard` },
      { label: 'My Patients', route: `${base}/nurse/patients`, group: 'Patient Care' },
      { label: 'Patient Vitals', route: `${base}/nurse/vitals`, group: 'Patient Care' },
      { label: 'Nursing Tasks', route: `${base}/nurse/tasks`, group: 'Patient Care' },
      { label: 'Medicine Administration', route: `${base}/nurse/medicine-admin`, group: 'Medication & Wards' },
      { label: 'OPD Patients', route: `${base}/nurse/opd`, group: 'Medication & Wards' },
      { label: 'IPD / Ward Patients', route: `${base}/nurse/ipd`, group: 'Medication & Wards' },
      { label: 'Patient Care Notes', route: `${base}/nurse/care-notes`, group: 'Clinical & Monitoring' },
      { label: 'Patient Monitoring', route: `${base}/nurse/monitoring`, group: 'Clinical & Monitoring' },
      { label: 'Medical Records', route: `${base}/nurse/medical-records`, group: 'Clinical & Monitoring' },
      { label: 'Duty Schedule', route: `${base}/nurse/duty-schedule`, group: 'Schedule & Leave' },
      { label: 'Leave Management', route: `${base}/nurse/leaves`, group: 'Schedule & Leave' },
      { label: 'Notifications', route: `${base}/nurse/notifications`, group: 'Reports & Account' },
      { label: 'My Payroll & Slips', route: `${base}/nurse/my-payroll`, group: 'Reports & Account' },
      { label: 'Reports', route: `${base}/nurse/reports`, group: 'Reports & Account' },
      { label: 'My Profile', route: `${base}/nurse/profile`, group: 'Reports & Account' },
      { label: 'Settings', route: `${base}/nurse/settings`, group: 'Reports & Account' },
    ];
  }

  if (label === 'RECEPTIONIST') {
    return [
      { label: 'Dashboard', route: `${base}/dashboard` },
      { label: 'Patient Registration', route: `${base}/receptionist/registration`, group: 'Front Desk' },
      { label: 'All Patients', route: `${base}/receptionist/patients`, group: 'Front Desk' },
      { label: 'Appointments', route: `${base}/receptionist/appointments`, group: 'Appointments' },
      { label: 'Appointment Calendar', route: `${base}/receptionist/calendar`, group: 'Appointments' },
      { label: 'Patient Check-in', route: `${base}/receptionist/checkin`, group: 'Queue & Tokens' },
      { label: 'Token Management', route: `${base}/receptionist/tokens`, group: 'Queue & Tokens' },
      { label: 'OPD Registration', route: `${base}/receptionist/opd`, group: 'Queue & Tokens' },
      { label: 'Doctor Availability', route: `${base}/receptionist/doctors`, group: 'Queue & Tokens' },
      { label: 'Patient Queue', route: `${base}/receptionist/queue`, group: 'Queue & Tokens' },
      { label: 'Notifications', route: `${base}/receptionist/notifications`, group: 'Reports & Account' },
      { label: 'My Payroll & Slips', route: `${base}/receptionist/my-payroll`, group: 'Reports & Account' },
      { label: 'Reports', route: `${base}/receptionist/reports`, group: 'Reports & Account' },
      { label: 'My Profile', route: `${base}/receptionist/profile`, group: 'Reports & Account' },
      { label: 'Settings', route: `${base}/receptionist/settings`, group: 'Reports & Account' },
    ];
  }

  if (label === 'PHARMACIST') {
    return [
      { label: 'Dashboard', route: `${base}/dashboard` },
      { label: 'Prescriptions', route: `${base}/pharmacist/prescriptions`, group: 'Dispensing' },
      { label: 'Medicine Dispensing', route: `${base}/pharmacist/dispensing`, group: 'Dispensing' },
      { label: 'Medicine Inventory', route: `${base}/pharmacist/inventory`, group: 'Inventory & Stock' },
      { label: 'All Medicines', route: `${base}/pharmacist/medicines`, group: 'Inventory & Stock' },
      { label: 'Medicine Categories', route: `${base}/pharmacist/categories`, group: 'Inventory & Stock' },
      { label: 'Stock Management', route: `${base}/pharmacist/stock`, group: 'Inventory & Stock' },
      { label: 'Purchase Management', route: `${base}/pharmacist/purchases`, group: 'Procurement & Expiry' },
      { label: 'Suppliers', route: `${base}/pharmacist/suppliers`, group: 'Procurement & Expiry' },
      { label: 'Expiry Management', route: `${base}/pharmacist/expiry`, group: 'Procurement & Expiry' },
      { label: 'Pharmacy Billing', route: `${base}/pharmacist/billing`, group: 'Billing & Sales' },
      { label: 'Sales History', route: `${base}/pharmacist/sales`, group: 'Billing & Sales' },
      { label: 'Notifications', route: `${base}/pharmacist/notifications`, group: 'Reports & Account' },
      { label: 'My Payroll & Slips', route: `${base}/pharmacist/my-payroll`, group: 'Reports & Account' },
      { label: 'Reports', route: `${base}/pharmacist/reports`, group: 'Reports & Account' },
      { label: 'My Profile', route: `${base}/pharmacist/profile`, group: 'Reports & Account' },
      { label: 'Settings', route: `${base}/pharmacist/settings`, group: 'Reports & Account' },
    ];
  }

  if (label === 'LAB_TECHNICIAN') {
    return [
      { label: 'Dashboard', route: `${base}/dashboard` },
      { label: 'Lab Test Requests', route: `${base}/lab/requests`, group: 'Test Intake' },
      { label: 'Sample Collection', route: `${base}/lab/sample-collection`, group: 'Test Intake' },
      { label: 'Sample Management', route: `${base}/lab/samples`, group: 'Test Intake' },
      { label: 'All Lab Tests', route: `${base}/lab/tests`, group: 'Processing & Results' },
      { label: 'Test Processing', route: `${base}/lab/processing`, group: 'Processing & Results' },
      { label: 'Test Results', route: `${base}/lab/results`, group: 'Processing & Results' },
      { label: 'Lab Reports', route: `${base}/lab/reports-list`, group: 'Reports & QA' },
      { label: 'Report Verification', route: `${base}/lab/verification`, group: 'Reports & QA' },
      { label: 'Lab Equipment', route: `${base}/lab/equipment`, group: 'Lab Setup' },
      { label: 'Test Categories', route: `${base}/lab/categories`, group: 'Lab Setup' },
      { label: 'Notifications', route: `${base}/lab/notifications`, group: 'Account & Analytics' },
      { label: 'My Payroll & Slips', route: `${base}/lab/my-payroll`, group: 'Account & Analytics' },
      { label: 'Reports & Analytics', route: `${base}/lab/reports`, group: 'Account & Analytics' },
      { label: 'My Profile', route: `${base}/lab/profile`, group: 'Account & Analytics' },
      { label: 'Settings', route: `${base}/lab/settings`, group: 'Account & Analytics' },
    ];
  }

  if (label === 'ACCOUNTANT') {
    return [
      { label: 'Dashboard', route: `${base}/dashboard` },
      { label: 'Billing & Invoices', route: `${base}/accountant/invoices`, group: 'Billing & Collections' },
      { label: 'Payment Collections', route: `${base}/accountant/collections`, group: 'Billing & Collections' },
      { label: 'Insurance & TPA', route: `${base}/accountant/claims`, group: 'Billing & Collections' },
      { label: 'Expenses & Ledger', route: `${base}/accountant/expenses`, group: 'Accounts & Cash' },
      { label: 'Employee Payroll', route: `${base}/accountant/payroll-employees`, group: 'Employee Payroll' },
      { label: 'Salary Management', route: `${base}/accountant/salary-management`, group: 'Employee Payroll' },
      { label: 'Salary Structure', route: `${base}/accountant/salary-structure`, group: 'Employee Payroll' },
      { label: 'Generate Salary', route: `${base}/accountant/generate-salary`, group: 'Employee Payroll' },
      { label: 'Salary Slips', route: `${base}/accountant/salary-slips`, group: 'Employee Payroll' },
      { label: 'Attendance & Deductions', route: `${base}/accountant/attendance-deductions`, group: 'Payroll Operations' },
      { label: 'Bonus & Incentives', route: `${base}/accountant/bonuses`, group: 'Payroll Operations' },
      { label: 'Payroll Approvals', route: `${base}/accountant/payroll-approvals`, group: 'Payroll Operations' },
      { label: 'Salary Payments', route: `${base}/accountant/salary-payments`, group: 'Payroll Operations' },
      { label: 'Payroll History', route: `${base}/accountant/payroll-history`, group: 'Payroll Operations' },
      { label: 'Employee Financial Reports', route: `${base}/accountant/payroll-reports`, group: 'Reports & Account' },
      { label: 'Notifications', route: `${base}/accountant/notifications`, group: 'Reports & Account' },
      { label: 'Financial Reports', route: `${base}/accountant/reports`, group: 'Reports & Account' },
      { label: 'My Profile', route: `${base}/accountant/profile`, group: 'Reports & Account' },
      { label: 'Settings', route: `${base}/accountant/settings`, group: 'Reports & Account' },
    ];
  }

  let keys: string[];
  keys = ['patients', 'appointments', 'clinical', 'ipd', 'ot', 'pharmacy', 'diagnostics', 'billing', 'support'];

  return [{ label: 'Dashboard', route: `${base}/dashboard` }, ...keys.map((k) => allLinks[k])];
}
