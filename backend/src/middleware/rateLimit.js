import rateLimit from 'express-rate-limit';

const message = { error: { message: 'Too many requests, please try again later.' } };

// Global API limiter.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message,
});

// Strict limiter for auth endpoints (brute-force protection).
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // only count failed logins
  message: { error: { message: 'Too many login attempts. Try again in 15 minutes.' } },
});
