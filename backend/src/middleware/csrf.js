import crypto from 'node:crypto';
import ApiError from '../utils/ApiError.js';

const CSRF_COOKIE = 'dmed_csrf';
const CSRF_HEADER = 'x-csrf-token';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Issues a CSRF token cookie (readable by JS) once per session. */
export function issueCsrf(req, res, next) {
  if (!req.cookies?.[CSRF_COOKIE]) {
    const token = crypto.randomBytes(24).toString('hex');
    res.cookie(CSRF_COOKIE, token, {
      httpOnly: false, // must be readable so the SPA can echo it in a header
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    });
    req.cookies[CSRF_COOKIE] = token;
  }
  next();
}

/**
 * Double-submit cookie verification for state-changing requests.
 * The header value must match the cookie value.
 */
export function verifyCsrf(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get(CSRF_HEADER);
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new ApiError(403, 'Invalid CSRF token'));
  }
  next();
}

export { CSRF_COOKIE, CSRF_HEADER };
