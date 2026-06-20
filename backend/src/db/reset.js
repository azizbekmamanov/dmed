import db from '../config/db.js';
import { seed } from './seed.js';
import logger from '../utils/logger.js';

// Drop tables on the live connection (safer than deleting the file while open).
db.exec(`
  PRAGMA foreign_keys = OFF;
  DROP TABLE IF EXISTS audit_logs;
  DROP TABLE IF EXISTS appointments;
  DROP TABLE IF EXISTS diagnoses;
  DROP TABLE IF EXISTS refresh_tokens;
  DROP TABLE IF EXISTS patients;
  DROP TABLE IF EXISTS users;
  PRAGMA foreign_keys = ON;
`);
logger.warn('All tables dropped.');

await seed({ force: true });
logger.info('Database reset and reseeded.');
process.exit(0);
