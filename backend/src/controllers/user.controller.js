import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { hashPassword } from '../utils/password.js';
import { recordAudit } from '../services/audit.service.js';

const pub = (u) => u && ({
  id: u.id, fullName: u.full_name, username: u.username, email: u.email,
  role: u.role, specialty: u.specialty, phone: u.phone,
  isActive: !!u.is_active, lastLogin: u.last_login, createdAt: u.created_at,
});

export const listUsers = asyncHandler(async (req, res) => {
  const { role, q } = req.query;
  const where = [];
  const params = {};
  if (role) { where.push('role = @role'); params.role = role; }
  if (q) { where.push('(full_name LIKE @q OR username LIKE @q OR email LIKE @q)'); params.q = `%${q}%`; }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM users ${whereSql} ORDER BY created_at DESC`).all(params);
  res.json({ data: rows.map(pub) });
});

/** Public list of clinicians for reception scheduling (no sensitive fields). */
export const listClinicians = asyncHandler(async (_req, res) => {
  const rows = db.prepare(
    "SELECT id, full_name, specialty FROM users WHERE role = 'clinician' AND is_active = 1 ORDER BY full_name"
  ).all();
  res.json({ data: rows.map((r) => ({ id: r.id, fullName: r.full_name, specialty: r.specialty })) });
});

export const createUser = asyncHandler(async (req, res) => {
  const b = req.body;
  const exists = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(b.username, b.email);
  if (exists) throw ApiError.conflict('Username or email already in use');

  const info = db.prepare(`
    INSERT INTO users (full_name, username, email, password_hash, role, specialty, phone)
    VALUES (@full_name, @username, @email, @password_hash, @role, @specialty, @phone)
  `).run({
    full_name: b.fullName,
    username: b.username,
    email: b.email,
    password_hash: await hashPassword(b.password),
    role: b.role,
    specialty: b.specialty ?? null,
    phone: b.phone ?? null,
  });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  recordAudit({ req, action: 'CREATE_USER', entity: 'user', entityId: user.id, meta: { role: b.role } });
  res.status(201).json({ user: pub(user) });
});

export const updateUser = asyncHandler(async (req, res) => {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!target) throw ApiError.notFound('User not found');
  const b = req.body;

  db.prepare(`
    UPDATE users SET
      full_name = COALESCE(@full_name, full_name),
      email = COALESCE(@email, email),
      role = COALESCE(@role, role),
      specialty = COALESCE(@specialty, specialty),
      phone = COALESCE(@phone, phone),
      is_active = COALESCE(@is_active, is_active),
      updated_at = datetime('now')
    WHERE id = @id
  `).run({
    id: target.id,
    full_name: b.fullName ?? null,
    email: b.email ?? null,
    role: b.role ?? null,
    specialty: b.specialty ?? null,
    phone: b.phone ?? null,
    is_active: b.isActive === undefined ? null : (b.isActive ? 1 : 0),
  });

  if (b.password) {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(await hashPassword(b.password), target.id);
  }

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(target.id);
  recordAudit({ req, action: 'UPDATE_USER', entity: 'user', entityId: target.id });
  res.json({ user: pub(updated) });
});

export const toggleUserActive = asyncHandler(async (req, res) => {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!target) throw ApiError.notFound('User not found');
  if (target.id === req.user.id) throw ApiError.badRequest('You cannot disable your own account');

  const next = target.is_active ? 0 : 1;
  db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(next, target.id);
  if (!next) db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE user_id = ?').run(target.id);

  recordAudit({ req, action: next ? 'ENABLE_USER' : 'DISABLE_USER', entity: 'user', entityId: target.id });
  res.json({ user: pub({ ...target, is_active: next }) });
});
