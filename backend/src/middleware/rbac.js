import ApiError from '../utils/ApiError.js';
import { can } from '../config/permissions.js';
import { recordAudit } from '../services/audit.service.js';

/**
 * Route guard: requires the authenticated user's role to hold ALL of the
 * given permissions. Denials are audited.
 */
export function requirePermission(...permissions) {
  return (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    const ok = permissions.every((p) => can(req.user.role, p));
    if (!ok) {
      recordAudit({
        req,
        action: 'ACCESS_DENIED',
        entity: 'permission',
        meta: { required: permissions, role: req.user.role, path: req.originalUrl },
        status: 'failure',
      });
      return next(ApiError.forbidden());
    }
    next();
  };
}

/** Restrict by role explicitly (useful for dashboards). */
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) return next(ApiError.forbidden());
    next();
  };
}
