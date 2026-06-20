import { verifyAccessToken } from '../utils/jwt.js';
import ApiError from '../utils/ApiError.js';
import db from '../config/db.js';

const getUserStmt = db.prepare(
  'SELECT id, full_name, username, email, role, specialty, is_active FROM users WHERE id = ?'
);

/**
 * Verifies the access token (Authorization: Bearer ...) and loads the
 * live user record so disabled/deleted accounts are rejected immediately.
 */
export function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw ApiError.unauthorized('Missing access token');

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw ApiError.unauthorized('Invalid or expired token');
    }

    const user = getUserStmt.get(payload.sub);
    if (!user) throw ApiError.unauthorized('Account no longer exists');
    if (!user.is_active) throw ApiError.forbidden('Account is disabled');

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export default authenticate;
