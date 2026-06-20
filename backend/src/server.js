import app from './app.js';
import { env } from './config/env.js';
import { initSchema } from './db/schema.js';
import { ensureSeed } from './db/seed.js';
import logger from './utils/logger.js';

// Prepare the database before accepting traffic.
initSchema();
ensureSeed(); // seeds demo data on first run only

const server = app.listen(env.port, () => {
  logger.info(`DMED API running → http://localhost:${env.port}/api  (env: ${env.nodeEnv})`);
});

const shutdown = (signal) => {
  logger.warn(`${signal} received — shutting down gracefully`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 8000).unref();
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (e) => logger.error('Unhandled rejection:', e));
