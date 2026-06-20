import db from '../config/db.js';

/**
 * Schema definition. Idempotent — safe to run on every boot.
 * Designed around 3 roles: admin, clinician, reception.
 */
export function initSchema() {
  db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name     TEXT    NOT NULL,
    username      TEXT    NOT NULL UNIQUE,
    email         TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    role          TEXT    NOT NULL CHECK (role IN ('admin','clinician','reception','patient')),
    specialty     TEXT,                       -- for clinicians
    phone         TEXT,
    is_active     INTEGER NOT NULL DEFAULT 1,
    last_login    TEXT,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS refresh_tokens (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    token_hash  TEXT    NOT NULL,
    jti         TEXT    NOT NULL UNIQUE,
    user_agent  TEXT,
    ip          TEXT,
    expires_at  TEXT    NOT NULL,
    revoked     INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS patients (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    mrn               TEXT    NOT NULL UNIQUE,   -- medical record number
    first_name        TEXT    NOT NULL,
    last_name         TEXT    NOT NULL,
    dob               TEXT    NOT NULL,          -- YYYY-MM-DD
    gender            TEXT    NOT NULL CHECK (gender IN ('male','female','other')),
    phone             TEXT,
    address           TEXT,
    blood_type        TEXT,
    allergies         TEXT,
    emergency_contact TEXT,
    status            TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','deceased')),
    registered_by     INTEGER,
    user_id           INTEGER UNIQUE,            -- linked patient-portal account (optional)
    created_at        TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at        TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (registered_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id)       REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS diagnoses (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id   INTEGER NOT NULL,
    clinician_id INTEGER,
    code         TEXT,                            -- ICD-10
    title        TEXT    NOT NULL,
    description  TEXT,
    severity     TEXT    NOT NULL DEFAULT 'moderate' CHECK (severity IN ('mild','moderate','severe','critical')),
    status       TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active','resolved','chronic')),
    created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at   TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (patient_id)   REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (clinician_id) REFERENCES users(id)    ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id    INTEGER NOT NULL,
    clinician_id  INTEGER NOT NULL,
    scheduled_at  TEXT    NOT NULL,              -- ISO datetime
    reason        TEXT,
    status        TEXT    NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','waiting','in_progress','completed','cancelled','no_show')),
    created_by    INTEGER,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (patient_id)   REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (clinician_id) REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (created_by)   REFERENCES users(id)    ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER,
    actor_name  TEXT,
    actor_role  TEXT,
    action      TEXT    NOT NULL,                -- e.g. LOGIN, CREATE_PATIENT
    entity      TEXT,                            -- e.g. patient, diagnosis
    entity_id   INTEGER,
    ip          TEXT,
    user_agent  TEXT,
    meta        TEXT,                            -- JSON string
    status      TEXT    NOT NULL DEFAULT 'success' CHECK (status IN ('success','failure')),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_diag_patient   ON diagnoses(patient_id);
  CREATE INDEX IF NOT EXISTS idx_diag_clinician ON diagnoses(clinician_id);
  CREATE INDEX IF NOT EXISTS idx_appt_clinician ON appointments(clinician_id);
  CREATE INDEX IF NOT EXISTS idx_appt_sched     ON appointments(scheduled_at);
  CREATE INDEX IF NOT EXISTS idx_audit_user     ON audit_logs(user_id);
  CREATE INDEX IF NOT EXISTS idx_audit_created  ON audit_logs(created_at);
  CREATE INDEX IF NOT EXISTS idx_patients_name  ON patients(last_name, first_name);
  `);
}

export default initSchema;
