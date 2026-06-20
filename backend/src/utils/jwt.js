import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

export const signAccessToken = (payload) =>
  jwt.sign(payload, env.jwt.accessSecret, { expiresIn: env.jwt.accessTtl });

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwt.accessSecret);

/**
 * Refresh tokens carry a unique jti so they can be tracked & revoked
 * individually in the refresh_tokens table.
 */
export const signRefreshToken = (payload) => {
  const jti = crypto.randomUUID();
  const token = jwt.sign({ ...payload, jti }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshTtl,
  });
  return { token, jti };
};

export const verifyRefreshToken = (token) =>
  jwt.verify(token, env.jwt.refreshSecret);

// Store only a hash of the refresh token, never the raw token.
export const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');
