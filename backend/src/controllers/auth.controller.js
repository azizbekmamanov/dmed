import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { verifyPassword } from '../utils/password.js';
import {
  signAccessToken, signRefreshToken, verifyRefreshToken, hashToken,
} from '../utils/jwt.js';
import { permissionsFor } from '../config/permissions.js';
import { recordAudit } from '../services/audit.service.js';
import { env } from '../config/env.js';
import ms from '../utils/ms.js';

const REFRESH_COOKIE = 'dmed_refresh';

const cookieOpts = () => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: 'lax',
  path: '/api/auth',
  maxAge: ms(env.jwt.refreshTtl),
});

const userByUsername = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?');
const userById = db.prepare('SELECT * FROM users WHERE id = ?');
const touchLogin = db.prepare("UPDATE users SET last_login = datetime('now') WHERE id = ?");
const insertRefresh = db.prepare(`
  INSERT INTO refresh_tokens (user_id, token_hash, jti, user_agent, ip, expires_at)
  VALUES (?, ?, ?, ?, ?, datetime('now', ?))
`);
const findRefresh = db.prepare('SELECT * FROM refresh_tokens WHERE jti = ?');
const revokeRefresh = db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE jti = ?');
const revokeAllForUser = db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE user_id = ?');
const linkedPatient = db.prepare('SELECT id FROM patients WHERE user_id = ?');

function publicUser(u) {
  return {
    id: u.id,
    fullName: u.full_name,
    username: u.username,
    email: u.email,
    role: u.role,
    specialty: u.specialty,
    // Patients are bound to exactly one medical record.
    patientId: u.role === 'patient' ? (linkedPatient.get(u.id)?.id ?? null) : undefined,
    permissions: permissionsFor(u.role),
  };
}

function issueTokens(user, req, res) {
  const access = signAccessToken({ sub: user.id, role: user.role });
  const { token: refresh, jti } = signRefreshToken({ sub: user.id, role: user.role });
  insertRefresh.run(
    user.id, hashToken(refresh), jti,
    req.get('user-agent') || null, req.ip || null,
    `+${ms(env.jwt.refreshTtl) / 1000} seconds`
  );
  res.cookie(REFRESH_COOKIE, refresh, cookieOpts());
  return access;
}

export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const user = userByUsername.get(username, username);

  if (!user || !user.is_active || !(await verifyPassword(password, user.password_hash))) {
    recordAudit({
      req, user: user || { username },
      action: 'LOGIN', entity: 'auth', status: 'failure',
      meta: { username },
    });
    throw ApiError.unauthorized('Invalid credentials');
  }

  touchLogin.run(user.id);
  const accessToken = issueTokens(user, req, res);
  recordAudit({ req, user, action: 'LOGIN', entity: 'auth' });

  res.json({ accessToken, user: publicUser(user) });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw ApiError.unauthorized('No refresh token');

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const stored = findRefresh.get(payload.jti);
  if (!stored || stored.revoked || stored.token_hash !== hashToken(token)) {
    // Possible token reuse — revoke everything for this user as a precaution.
    if (payload.sub) revokeAllForUser.run(payload.sub);
    throw ApiError.unauthorized('Refresh token reuse detected');
  }

  const user = userById.get(payload.sub);
  if (!user || !user.is_active) throw ApiError.unauthorized('Account unavailable');

  // Rotate: revoke the old token, issue a new pair.
  revokeRefresh.run(payload.jti);
  const accessToken = issueTokens(user, req, res);

  res.json({ accessToken, user: publicUser(user) });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      revokeRefresh.run(payload.jti);
      recordAudit({ req, user: { id: payload.sub, role: payload.role }, action: 'LOGOUT', entity: 'auth' });
    } catch { /* ignore invalid token on logout */ }
  }
  res.clearCookie(REFRESH_COOKIE, { ...cookieOpts(), maxAge: undefined });
  res.json({ message: 'Logged out' });
});

export const me = asyncHandler(async (req, res) => {
  const user = userById.get(req.user.id);
  if (!user) throw ApiError.unauthorized();
  res.json({ user: publicUser(user) });
});
