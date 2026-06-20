import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

export const hashPassword = (plain) => bcrypt.hash(plain, env.bcryptRounds);
export const verifyPassword = (plain, hash) => bcrypt.compare(plain, hash);

/**
 * Lightweight password policy used at the validation layer too.
 * Min 8 chars, at least one letter and one number.
 */
export const isStrongPassword = (pw) =>
  typeof pw === 'string' && pw.length >= 8 && /[A-Za-z]/.test(pw) && /\d/.test(pw);
