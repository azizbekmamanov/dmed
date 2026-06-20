import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { recordAudit } from '../services/audit.service.js';
import { hashPassword } from '../utils/password.js';
import { nanoid } from 'nanoid';

const ageFromDob = (dob) => {
  const d = new Date(dob);
  const diff = Date.now() - d.getTime();
  return Math.max(0, Math.floor(diff / 31557600000));
};

const decorate = (p) => (p ? { ...p, age: ageFromDob(p.dob), fullName: `${p.first_name} ${p.last_name}` } : p);

export const listPatients = asyncHandler(async (req, res) => {
  const { q = '', status, gender, page = 1, limit = 20, sort = 'created_at' } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  const where = [];
  const params = {};
  if (q) {
    where.push('(p.first_name LIKE @q OR p.last_name LIKE @q OR p.mrn LIKE @q OR p.phone LIKE @q)');
    params.q = `%${q}%`;
  }
  if (status) { where.push('p.status = @status'); params.status = status; }
  if (gender) { where.push('p.gender = @gender'); params.gender = gender; }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const sortable = { created_at: 'p.created_at', name: 'p.last_name', mrn: 'p.mrn' };
  const orderBy = sortable[sort] || 'p.created_at';

  const total = db.prepare(`SELECT COUNT(*) n FROM patients p ${whereSql}`).get(params).n;
  const rows = db.prepare(`
    SELECT p.*,
      (SELECT COUNT(*) FROM diagnoses d WHERE d.patient_id = p.id AND d.status = 'active') AS active_diagnoses
    FROM patients p
    ${whereSql}
    ORDER BY ${orderBy} DESC
    LIMIT @limit OFFSET @offset
  `).all({ ...params, limit: Number(limit), offset });

  res.json({
    data: rows.map(decorate),
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

export const getPatient = asyncHandler(async (req, res) => {
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id);
  if (!patient) throw ApiError.notFound('Patient not found');
  res.json({ patient: decorate(patient) });
});

/** Full clinical timeline: diagnoses + appointments merged chronologically. */
export const getPatientTimeline = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(id);
  if (!patient) throw ApiError.notFound('Patient not found');

  const diagnoses = db.prepare(`
    SELECT d.*, u.full_name AS clinician_name
    FROM diagnoses d LEFT JOIN users u ON u.id = d.clinician_id
    WHERE d.patient_id = ? ORDER BY d.created_at DESC
  `).all(id);

  const appointments = db.prepare(`
    SELECT a.*, u.full_name AS clinician_name
    FROM appointments a LEFT JOIN users u ON u.id = a.clinician_id
    WHERE a.patient_id = ? ORDER BY a.scheduled_at DESC
  `).all(id);

  const timeline = [
    ...diagnoses.map((d) => ({ type: 'diagnosis', at: d.created_at, data: d })),
    ...appointments.map((a) => ({ type: 'appointment', at: a.scheduled_at, data: a })),
  ].sort((x, y) => new Date(y.at) - new Date(x.at));

  res.json({ patient: decorate(patient), diagnoses, appointments, timeline });
});

export const createPatient = asyncHandler(async (req, res) => {
  const b = req.body;
  const mrn = `MRN-${new Date().getFullYear()}-${nanoid(8).toUpperCase()}`;

  // Optionally provision a patient-portal login alongside the record.
  let accountUserId = null;
  if (b.createAccount) {
    const taken = db.prepare('SELECT id FROM users WHERE username = ?').get(b.username);
    if (taken) throw ApiError.conflict('Bu login band — boshqa login tanlang');
    const passwordHash = await hashPassword(b.password);

    db.exec('BEGIN');
    try {
      const u = db.prepare(`
        INSERT INTO users (full_name, username, email, password_hash, role, phone)
        VALUES (@full_name, @username, @email, @password_hash, 'patient', @phone)
      `).run({
        full_name: `${b.firstName} ${b.lastName}`,
        username: b.username,
        email: `${b.username}@patient.dmed.uz`,
        password_hash: passwordHash,
        phone: b.phone ?? null,
      });
      accountUserId = u.lastInsertRowid;
      insertPatient(b, mrn, req.user.id, accountUserId);
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  } else {
    insertPatient(b, mrn, req.user.id, null);
  }

  const patient = db.prepare('SELECT * FROM patients WHERE mrn = ?').get(mrn);
  recordAudit({ req, action: 'CREATE_PATIENT', entity: 'patient', entityId: patient.id, meta: { mrn, account: !!accountUserId } });
  res.status(201).json({ patient: decorate(patient), accountCreated: !!accountUserId });
});

function insertPatient(b, mrn, registeredBy, userId) {
  db.prepare(`
    INSERT INTO patients (mrn, first_name, last_name, dob, gender, phone, address, blood_type, allergies, emergency_contact, registered_by, user_id)
    VALUES (@mrn, @first_name, @last_name, @dob, @gender, @phone, @address, @blood_type, @allergies, @emergency_contact, @registered_by, @user_id)
  `).run({
    mrn,
    first_name: b.firstName,
    last_name: b.lastName,
    dob: b.dob,
    gender: b.gender,
    phone: b.phone ?? null,
    address: b.address ?? null,
    blood_type: b.bloodType ?? null,
    allergies: b.allergies ?? null,
    emergency_contact: b.emergencyContact ?? null,
    registered_by: registeredBy,
    user_id: userId,
  });
}

export const updatePatient = asyncHandler(async (req, res) => {
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id);
  if (!patient) throw ApiError.notFound('Patient not found');

  const b = req.body;
  db.prepare(`
    UPDATE patients SET
      first_name = COALESCE(@first_name, first_name),
      last_name = COALESCE(@last_name, last_name),
      dob = COALESCE(@dob, dob),
      gender = COALESCE(@gender, gender),
      phone = COALESCE(@phone, phone),
      address = COALESCE(@address, address),
      blood_type = COALESCE(@blood_type, blood_type),
      allergies = COALESCE(@allergies, allergies),
      emergency_contact = COALESCE(@emergency_contact, emergency_contact),
      status = COALESCE(@status, status),
      updated_at = datetime('now')
    WHERE id = @id
  `).run({
    id: patient.id,
    first_name: b.firstName ?? null,
    last_name: b.lastName ?? null,
    dob: b.dob ?? null,
    gender: b.gender ?? null,
    phone: b.phone ?? null,
    address: b.address ?? null,
    blood_type: b.bloodType ?? null,
    allergies: b.allergies ?? null,
    emergency_contact: b.emergencyContact ?? null,
    status: b.status ?? null,
  });

  const updated = db.prepare('SELECT * FROM patients WHERE id = ?').get(patient.id);
  recordAudit({ req, action: 'UPDATE_PATIENT', entity: 'patient', entityId: patient.id });
  res.json({ patient: decorate(updated) });
});

export const deletePatient = asyncHandler(async (req, res) => {
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id);
  if (!patient) throw ApiError.notFound('Patient not found');
  db.prepare('DELETE FROM patients WHERE id = ?').run(patient.id);
  recordAudit({ req, action: 'DELETE_PATIENT', entity: 'patient', entityId: patient.id, meta: { mrn: patient.mrn } });
  res.json({ message: 'Patient deleted' });
});
