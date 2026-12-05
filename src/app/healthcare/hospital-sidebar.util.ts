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

  if (user.role === 'customer' || label === 'PATIENT') {
    return [
      { label: 'Dashboard', route: `${base}/dashboard` },
      { label: 'My Appointments & Token', route: `${base}/hospital/appointments` },
      { label: 'My Prescriptions & Visits', route: `${base}/hospital/clinical` },
      { label: 'My Lab Reports', route: `${base}/hospital/diagnostics` },
      { label: 'My Bills', route: `${base}/hospital/billing` },
    ];
  }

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

  let keys: string[];
  if (label === 'RECEPTIONIST') {
    keys = ['patients', 'appointments', 'billing'];
  } else if (label === 'COMPOUNDER') {
    keys = ['patients', 'appointments', 'pharmacy', 'ipd', 'billing'];
  } else if (label === 'PHARMACIST') {
    keys = ['pharmacy', 'patients', 'billing'];
  } else if (label === 'LAB_TECHNICIAN' || label === 'RADIOLOGIST') {
    keys = ['diagnostics', 'patients'];
  } else if (label === 'NURSE') {
    keys = ['patients', 'appointments', 'clinical', 'ipd', 'support'];
  } else if (label === 'ACCOUNTANT' || label === 'CASHIER') {
    keys = ['billing', 'appointments', 'patients'];
  } else if (label === 'DOCTOR') {
    keys = ['appointments', 'clinical', 'ipd', 'ot', 'diagnostics', 'patients'];
  } else if (label === 'STAFF' || label === 'HR_MANAGER') {
    keys = ['ipd', 'support', 'appointments'];
  } else {
    keys = ['patients', 'appointments', 'clinical', 'ipd', 'ot', 'pharmacy', 'diagnostics', 'billing', 'support'];
  }

  return [{ label: 'Dashboard', route: `${base}/dashboard` }, ...keys.map((k) => allLinks[k])];
}
