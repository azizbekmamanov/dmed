import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';
import { env } from '../config/env.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Internal server error';
  const details = err.details || undefined;

  // Normalise common SQLite constraint errors.
  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    status = 409;
    message = 'A record with these details already exists';
  }

  if (status >= 500) {
    logger.error(`${req.method} ${req.originalUrl} →`, err);
  }

  res.status(status).json({
    error: {
      message,
      ...(details ? { details } : {}),
      ...(env.isProd ? {} : { stack: status >= 500 ? err.stack : undefined }),
    },
  });
}
