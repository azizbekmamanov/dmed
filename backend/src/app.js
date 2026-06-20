import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import routes from './routes/index.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { issueCsrf, verifyCsrf } from './middleware/csrf.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Behind a proxy (so req.ip / secure cookies behave) — safe locally too.
app.set('trust proxy', 1);

// ── Security headers ──────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // API only; the SPA is served separately by Vite
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ── CORS (credentials so the refresh cookie flows) ────────────────
app.use(cors({
  origin: env.clientOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
}));

// ── Body & cookie parsing (hardened limits) ───────────────────────
app.use(express.json({ limit: '256kb' }));
app.use(express.urlencoded({ extended: false, limit: '256kb' }));
app.use(cookieParser());

// ── CSRF: issue a token cookie, verify on mutating requests ───────
app.use(issueCsrf);
app.get('/api/csrf', (req, res) => res.json({ csrfToken: req.cookies.dmed_csrf }));

// ── Rate limiting + CSRF guard on the API surface ─────────────────
app.use('/api', apiLimiter, verifyCsrf, routes);

// ── 404 + centralised error handling ──────────────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;
