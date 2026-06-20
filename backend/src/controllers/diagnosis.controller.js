import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { recordAudit } from '../services/audit.service.js';

export const listDiagnoses = asyncHandler(async (req, res) => {
  const { patientId, severity, status, mine } = req.query;
  const where = [];
  const params = {};
  if (patientId) { where.push('d.patient_id = @patientId'); params.patientId = Number(patientId); }
  if (severity) { where.push('d.severity = @severity'); params.severity = severity; }
  if (status) { where.push('d.status = @status'); params.status = status; }
  if (mine === 'true') { where.push('d.clinician_id = @uid'); params.uid = req.user.id; }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const rows = db.prepare(`
    SELECT d.*, p.first_name, p.last_name, p.mrn, u.full_name AS clinician_name
    FROM diagnoses d
    JOIN patients p ON p.id = d.patient_id
    LEFT JOIN users u ON u.id = d.clinician_id
    ${whereSql}
    ORDER BY d.created_at DESC
    LIMIT 200
  `).all(params);

  res.json({ data: rows });
});

export const createDiagnosis = asyncHandler(async (req, res) => {
  const b = req.body;
  const patient = db.prepare('SELECT id FROM patients WHERE id = ?').get(b.patientId);
  if (!patient) throw ApiError.notFound('Patient not found');

  const info = db.prepare(`
    INSERT INTO diagnoses (patient_id, clinician_id, code, title, description, severity, status)
    VALUES (@patient_id, @clinician_id, @code, @title, @description, @severity, @status)
  `).run({
    patient_id: b.patientId,
    clinician_id: req.user.id,
    code: b.code ?? null,
    title: b.title,
    description: b.description ?? null,
    severity: b.severity || 'moderate',
    status: b.status || 'active',
  });

  const diagnosis = db.prepare('SELECT * FROM diagnoses WHERE id = ?').get(info.lastInsertRowid);
  recordAudit({ req, action: 'CREATE_DIAGNOSIS', entity: 'diagnosis', entityId: diagnosis.id, meta: { patientId: b.patientId } });
  res.status(201).json({ diagnosis });
});

export const updateDiagnosis = asyncHandler(async (req, res) => {
  const diagnosis = db.prepare('SELECT * FROM diagnoses WHERE id = ?').get(req.params.id);
  if (!diagnosis) throw ApiError.notFound('Diagnosis not found');

  // A clinician may only edit their own diagnoses.
  if (diagnosis.clinician_id && diagnosis.clinician_id !== req.user.id) {
    throw ApiError.forbidden('You can only edit your own diagnoses');
  }

  const b = req.body;
  db.prepare(`
    UPDATE diagnoses SET
      code = COALESCE(@code, code),
      title = COALESCE(@title, title),
      description = COALESCE(@description, description),
      severity = COALESCE(@severity, severity),
      status = COALESCE(@status, status),
      updated_at = datetime('now')
    WHERE id = @id
  `).run({
    id: diagnosis.id,
    code: b.code ?? null,
    title: b.title ?? null,
    description: b.description ?? null,
    severity: b.severity ?? null,
    status: b.status ?? null,
  });

  const updated = db.prepare('SELECT * FROM diagnoses WHERE id = ?').get(diagnosis.id);
  recordAudit({ req, action: 'UPDATE_DIAGNOSIS', entity: 'diagnosis', entityId: diagnosis.id });
  res.json({ diagnosis: updated });
});
