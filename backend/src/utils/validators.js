import { z } from 'zod';

const trimmed = (min, max, label) =>
  z.string().trim().min(min, `${label} is required`).max(max, `${label} is too long`);

export const loginSchema = z.object({
  username: trimmed(3, 60, 'Username'),
  password: z.string().min(1, 'Password is required').max(200),
});

const passwordField = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(200)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

export const createUserSchema = z.object({
  fullName: trimmed(2, 120, 'Full name'),
  username: trimmed(3, 60, 'Username').regex(/^[a-zA-Z0-9._-]+$/, 'Username may contain letters, numbers, . _ -'),
  email: z.string().trim().email('Invalid email').max(160),
  password: passwordField,
  role: z.enum(['admin', 'clinician', 'reception']),
  specialty: z.string().trim().max(120).optional().nullable(),
  phone: z.string().trim().max(40).optional().nullable(),
});

export const updateUserSchema = z.object({
  fullName: trimmed(2, 120, 'Full name').optional(),
  email: z.string().trim().email('Invalid email').max(160).optional(),
  password: passwordField.optional(),
  role: z.enum(['admin', 'clinician', 'reception']).optional(),
  specialty: z.string().trim().max(120).optional().nullable(),
  phone: z.string().trim().max(40).optional().nullable(),
  isActive: z.boolean().optional(),
});

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD');

const patientBase = z.object({
  firstName: trimmed(1, 80, 'First name'),
  lastName: trimmed(1, 80, 'Last name'),
  dob: dateStr,
  gender: z.enum(['male', 'female', 'other']),
  phone: z.string().trim().max(40).optional().nullable(),
  address: z.string().trim().max(300).optional().nullable(),
  bloodType: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional().nullable(),
  allergies: z.string().trim().max(500).optional().nullable(),
  emergencyContact: z.string().trim().max(120).optional().nullable(),
});

export const createPatientSchema = patientBase.extend({
  // Optional patient-portal account created at registration time.
  createAccount: z.boolean().optional(),
  username: z.string().trim().min(3).max(60).regex(/^[a-zA-Z0-9._-]+$/, 'Login may contain letters, numbers, . _ -').optional(),
  password: passwordField.optional(),
}).refine((d) => !d.createAccount || (d.username && d.password), {
  message: 'Account creation requires a username and password',
  path: ['username'],
});

export const updatePatientSchema = patientBase.partial().extend({
  status: z.enum(['active', 'inactive', 'deceased']).optional(),
});

export const createDiagnosisSchema = z.object({
  patientId: z.coerce.number().int().positive(),
  code: z.string().trim().max(20).optional().nullable(),
  title: trimmed(2, 160, 'Title'),
  description: z.string().trim().max(2000).optional().nullable(),
  severity: z.enum(['mild', 'moderate', 'severe', 'critical']).optional(),
  status: z.enum(['active', 'resolved', 'chronic']).optional(),
});

export const updateDiagnosisSchema = z.object({
  code: z.string().trim().max(20).optional().nullable(),
  title: trimmed(2, 160, 'Title').optional(),
  description: z.string().trim().max(2000).optional().nullable(),
  severity: z.enum(['mild', 'moderate', 'severe', 'critical']).optional(),
  status: z.enum(['active', 'resolved', 'chronic']).optional(),
});

export const createAppointmentSchema = z.object({
  patientId: z.coerce.number().int().positive(),
  clinicianId: z.coerce.number().int().positive(),
  scheduledAt: z.string().min(10, 'Scheduled time is required'),
  reason: z.string().trim().max(300).optional().nullable(),
  status: z.enum(['scheduled', 'waiting', 'in_progress', 'completed', 'cancelled', 'no_show']).optional(),
});

export const appointmentStatusSchema = z.object({
  status: z.enum(['scheduled', 'waiting', 'in_progress', 'completed', 'cancelled', 'no_show']),
});
