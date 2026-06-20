import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../../', env.dbFile);

// Ensure the data directory exists.
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);

// Production-grade SQLite pragmas (node:sqlite has no .pragma helper).
db.exec('PRAGMA journal_mode = WAL');     // concurrent reads + durable writes
db.exec('PRAGMA foreign_keys = ON');      // enforce referential integrity
db.exec('PRAGMA synchronous = NORMAL');
db.exec('PRAGMA busy_timeout = 5000');

export default db;
export { dbPath };
