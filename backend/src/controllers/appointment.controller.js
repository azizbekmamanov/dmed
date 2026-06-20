import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { recordAudit } from '../services/audit.service.js';

const baseSelect = `
  SELECT a.*,
    p.first_name, p.last_name, p.mrn, p.phone,
    u.full_name AS clinician_name, u.specialty
  FROM appointments a
  JOIN patients p ON p.id = a.patient_id
  JOIN users u ON u.id = a.clinician_id
`;

export const listAppointments = asyncHandler(async (req, res) => {
  const { date, clinicianId, status, mine, scope } = req.query;
  const where = [];
  const params = {};

  if (date) { where.push("date(a.scheduled_at) = @date"); params.date = date; }
  if (clinicianId) { where.push('a.clinician_id = @clinicianId'); params.clinicianId = Number(clinicianId); }
  if (status) { where.push('a.status = @status'); params.status = status; }
  // Clinicians default to seeing only their own appointments.
  if (mine === 'true' || (req.user.role === 'clinician' && scope !== 'all')) {
    where.push('a.clinician_id = @uid'); params.uid = req.user.id;
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const rows = db.prepare(`${baseSelect} ${whereSql} ORDER BY a.scheduled_at ASC LIMIT 300`).all(params);
  res.json({ data: rows });
});

/** Live queue board for reception — today's non-finished appointments. */
export const getQueue = asyncHandler(async (_req, res) => {
  const rows = db.prepare(`
    ${baseSelect}
    WHERE date(a.scheduled_at) = date('now')
      AND a.status IN ('scheduled','waiting','in_progress')
    ORDER BY
      CASE a.status WHEN 'in_progress' THEN 0 WHEN 'waiting' THEN 1 ELSE 2 END,
      a.scheduled_at ASC
  `).all();
  res.json({ data: rows });
});

export const createAppointment = asyncHandler(async (req, res) => {
  const b = req.body;
  const patient = db.prepare('SELECT id FROM patients WHERE id = ?').get(b.patientId);
  if (!patient) throw ApiError.notFound('Patient not found');
  const clinician = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'clinician'").get(b.clinicianId);
  if (!clinician) throw ApiError.badRequest('Selected clinician is invalid');

  const info = db.prepare(`
    INSERT INTO appointments (patient_id, clinician_id, scheduled_at, reason, status, created_by)
    VALUES (@patient_id, @clinician_id, @scheduled_at, @reason, @status, @created_by)
  `).run({
    patient_id: b.patientId,
    clinician_id: b.clinicianId,
    scheduled_at: b.scheduledAt,
    reason: b.reason ?? null,
    status: b.status || 'scheduled',
    created_by: req.user.id,
  });

  const appt = db.prepare(`${baseSelect} WHERE a.id = ?`).get(info.lastInsertRowid);
  recordAudit({ req, action: 'CREATE_APPOINTMENT', entity: 'appointment', entityId: appt.id });
  res.status(201).json({ appointment: appt });
});

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const appt = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  if (!appt) throw ApiError.notFound('Appointment not found');

  db.prepare("UPDATE appointments SET status = @status, updated_at = datetime('now') WHERE id = @id")
    .run({ id: appt.id, status: req.body.status });

  const updated = db.prepare(`${baseSelect} WHERE a.id = ?`).get(appt.id);
  recordAudit({ req, action: 'UPDATE_APPOINTMENT', entity: 'appointment', entityId: appt.id, meta: { status: req.body.status } });
  res.json({ appointment: updated });
});
