/**
 * Central permission catalogue + role → permission matrix.
 * This is the SINGLE SOURCE OF TRUTH enforced on the backend.
 * The frontend mirrors these to hide UI, but every API route re-checks here.
 */
export const PERMISSIONS = {
  // Users / system administration
  USER_MANAGE: 'user:manage',
  AUDIT_VIEW: 'audit:view',
  SYSTEM_VIEW: 'system:view',

  // Patients
  PATIENT_VIEW: 'patient:view',
  PATIENT_CREATE: 'patient:create',
  PATIENT_UPDATE: 'patient:update',
  PATIENT_DELETE: 'patient:delete',

  // Clinical
  DIAGNOSIS_VIEW: 'diagnosis:view',
  DIAGNOSIS_CREATE: 'diagnosis:create',
  DIAGNOSIS_UPDATE: 'diagnosis:update',

  // Appointments / front desk
  APPOINTMENT_VIEW: 'appointment:view',
  APPOINTMENT_MANAGE: 'appointment:manage',
  QUEUE_MANAGE: 'queue:manage',

  // Patient portal (self-service, own records only)
  PORTAL_VIEW: 'portal:view',

  // Dashboards
  DASH_ADMIN: 'dashboard:admin',
  DASH_CLINICIAN: 'dashboard:clinician',
  DASH_RECEPTION: 'dashboard:reception',
  DASH_PATIENT: 'dashboard:patient',
};

const P = PERMISSIONS;

export const ROLE_PERMISSIONS = {
  admin: [
    P.USER_MANAGE, P.AUDIT_VIEW, P.SYSTEM_VIEW,
    P.PATIENT_VIEW, P.PATIENT_CREATE, P.PATIENT_UPDATE, P.PATIENT_DELETE,
    P.DIAGNOSIS_VIEW,
    P.APPOINTMENT_VIEW, P.APPOINTMENT_MANAGE, P.QUEUE_MANAGE,
    P.DASH_ADMIN,
  ],
  clinician: [
    P.PATIENT_VIEW, P.PATIENT_UPDATE,
    P.DIAGNOSIS_VIEW, P.DIAGNOSIS_CREATE, P.DIAGNOSIS_UPDATE,
    P.APPOINTMENT_VIEW,
    P.DASH_CLINICIAN,
  ],
  reception: [
    P.PATIENT_VIEW, P.PATIENT_CREATE, P.PATIENT_UPDATE,
    P.APPOINTMENT_VIEW, P.APPOINTMENT_MANAGE, P.QUEUE_MANAGE,
    P.DASH_RECEPTION,
  ],
  // Patients can ONLY reach the portal — never the staff data endpoints.
  patient: [
    P.PORTAL_VIEW, P.DASH_PATIENT,
  ],
};

export const can = (role, permission) =>
  (ROLE_PERMISSIONS[role] || []).includes(permission);

export const permissionsFor = (role) => ROLE_PERMISSIONS[role] || [];

export const HOME_ROUTE = {
  admin: '/admin',
  clinician: '/clinician',
  reception: '/reception',
  patient: '/portal',
};
