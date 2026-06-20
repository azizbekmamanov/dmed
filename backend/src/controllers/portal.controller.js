import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

/**
 * Patient self-service portal.
 * SECURITY: every query is scoped to the patient record linked to the
 * authenticated user (patients.user_id = req.user.id). A patient can NEVER
 * read another patient's data — there is no id parameter to tamper with.
 */
const ownPatient = db.prepare('SELECT * FROM patients WHERE user_id = ?');

const ageFromDob = (dob) => Math.max(0, Math.floor((Date.now() - new Date(dob).getTime()) / 31557600000));

function requireOwnPatient(req) {
  const p = ownPatient.get(req.user.id);
  if (!p) throw ApiError.notFound('Sizning hisobingizga bemor kartasi bog‘lanmagan');
  return p;
}

export const portalProfile = asyncHandler(async (req, res) => {
  const p = requireOwnPatient(req);
  res.json({
    patient: {
      id: p.id, mrn: p.mrn, fullName: `${p.first_name} ${p.last_name}`,
      firstName: p.first_name, lastName: p.last_name, age: ageFromDob(p.dob),
      dob: p.dob, gender: p.gender, phone: p.phone, address: p.address,
      bloodType: p.blood_type, allergies: p.allergies, emergencyContact: p.emergency_contact,
      status: p.status, createdAt: p.created_at,
    },
  });
});

export const portalDashboard = asyncHandler(async (req, res) => {
  const p = requireOwnPatient(req);

  const stats = {
    totalDiagnoses: db.prepare('SELECT COUNT(*) n FROM diagnoses WHERE patient_id = ?').get(p.id).n,
    activeDiagnoses: db.prepare("SELECT COUNT(*) n FROM diagnoses WHERE patient_id = ? AND status='active'").get(p.id).n,
    upcomingAppointments: db.prepare("SELECT COUNT(*) n FROM appointments WHERE patient_id = ? AND scheduled_at >= datetime('now') AND status NOT IN ('cancelled','no_show')").get(p.id).n,
    totalVisits: db.prepare("SELECT COUNT(*) n FROM appointments WHERE patient_id = ? AND status='completed'").get(p.id).n,
  };

  const nextAppointment = db.prepare(`
    SELECT a.id, a.scheduled_at, a.reason, a.status, u.full_name AS clinician_name, u.specialty
    FROM appointments a LEFT JOIN users u ON u.id = a.clinician_id
    WHERE a.patient_id = ? AND a.scheduled_at >= datetime('now') AND a.status NOT IN ('cancelled','no_show')
    ORDER BY a.scheduled_at ASC LIMIT 1
  `).get(p.id) || null;

  const activeDiagnoses = db.prepare(`
    SELECT d.id, d.code, d.title, d.severity, d.status, d.created_at, u.full_name AS clinician_name
    FROM diagnoses d LEFT JOIN users u ON u.id = d.clinician_id
    WHERE d.patient_id = ? AND d.status = 'active'
    ORDER BY d.created_at DESC LIMIT 5
  `).all(p.id);

  res.json({
    patient: { fullName: `${p.first_name} ${p.last_name}`, mrn: p.mrn, bloodType: p.blood_type, allergies: p.allergies },
    stats, nextAppointment, activeDiagnoses,
  });
});

export const portalRecords = asyncHandler(async (req, res) => {
  const p = requireOwnPatient(req);
  const diagnoses = db.prepare(`
    SELECT d.id, d.code, d.title, d.description, d.severity, d.status, d.created_at, u.full_name AS clinician_name
    FROM diagnoses d LEFT JOIN users u ON u.id = d.clinician_id
    WHERE d.patient_id = ? ORDER BY d.created_at DESC
  `).all(p.id);

  const appointments = db.prepare(`
    SELECT a.id, a.scheduled_at, a.reason, a.status, u.full_name AS clinician_name, u.specialty
    FROM appointments a LEFT JOIN users u ON u.id = a.clinician_id
    WHERE a.patient_id = ? ORDER BY a.scheduled_at DESC
  `).all(p.id);

  const timeline = [
    ...diagnoses.map((d) => ({ type: 'diagnosis', at: d.created_at, data: d })),
    ...appointments.map((a) => ({ type: 'appointment', at: a.scheduled_at, data: a })),
  ].sort((x, y) => new Date(y.at) - new Date(x.at));

  res.json({ diagnoses, appointments, timeline });
});

export const portalAppointments = asyncHandler(async (req, res) => {
  const p = requireOwnPatient(req);
  const appointments = db.prepare(`
    SELECT a.id, a.scheduled_at, a.reason, a.status, u.full_name AS clinician_name, u.specialty
    FROM appointments a LEFT JOIN users u ON u.id = a.clinician_id
    WHERE a.patient_id = ? ORDER BY a.scheduled_at DESC
  `).all(p.id);
  const now = Date.now();
  res.json({
    upcoming: appointments.filter((a) => new Date(a.scheduled_at.replace(' ', 'T')) >= now && !['cancelled', 'no_show'].includes(a.status)),
    past: appointments.filter((a) => new Date(a.scheduled_at.replace(' ', 'T')) < now || ['cancelled', 'no_show'].includes(a.status)),
  });
});
