import db from '../config/db.js';
import asyncHandler from '../utils/asyncHandler.js';

const scalar = (sql, ...p) => db.prepare(sql).get(...p);

/* ───────────────────────── ADMIN DASHBOARD ───────────────────────── */
export const adminDashboard = asyncHandler(async (_req, res) => {
  const counts = {
    users: scalar('SELECT COUNT(*) n FROM users').n,
    clinicians: scalar("SELECT COUNT(*) n FROM users WHERE role='clinician'").n,
    reception: scalar("SELECT COUNT(*) n FROM users WHERE role='reception'").n,
    admins: scalar("SELECT COUNT(*) n FROM users WHERE role='admin'").n,
    patients: scalar('SELECT COUNT(*) n FROM patients').n,
    diagnoses: scalar('SELECT COUNT(*) n FROM diagnoses').n,
    appointments: scalar('SELECT COUNT(*) n FROM appointments').n,
    activeDiagnoses: scalar("SELECT COUNT(*) n FROM diagnoses WHERE status='active'").n,
  };

  // Patient registrations over the last 6 months.
  const growth = db.prepare(`
    SELECT strftime('%Y-%m', created_at) AS month, COUNT(*) AS patients
    FROM patients
    WHERE created_at >= date('now','-6 months')
    GROUP BY month ORDER BY month
  `).all();

  // Diagnoses by severity (for a pie/donut).
  const severity = db.prepare(
    "SELECT severity, COUNT(*) AS count FROM diagnoses GROUP BY severity"
  ).all();

  // System activity: audit entries per day (last 7 days).
  const activity = db.prepare(`
    SELECT date(created_at) AS day, COUNT(*) AS events
    FROM audit_logs
    WHERE created_at >= date('now','-7 days')
    GROUP BY day ORDER BY day
  `).all();

  const recentAudit = db.prepare(
    'SELECT id, actor_name, actor_role, action, entity, status, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 8'
  ).all();

  const failedLogins24h = scalar(
    "SELECT COUNT(*) n FROM audit_logs WHERE action='LOGIN' AND status='failure' AND created_at >= datetime('now','-1 day')"
  ).n;

  res.json({
    counts,
    charts: { growth, severity, activity },
    recentAudit,
    system: {
      failedLogins24h,
      activeSessions: scalar('SELECT COUNT(*) n FROM refresh_tokens WHERE revoked=0').n,
      dbStatus: 'online',
      uptimeSec: Math.floor(process.uptime()),
    },
  });
});

/* ─────────────────────── CLINICIAN DASHBOARD ─────────────────────── */
export const clinicianDashboard = asyncHandler(async (req, res) => {
  const uid = req.user.id;

  const todaysPatients = db.prepare(`
    SELECT a.id AS appointment_id, a.scheduled_at, a.status, a.reason,
           p.id AS patient_id, p.first_name, p.last_name, p.mrn
    FROM appointments a JOIN patients p ON p.id = a.patient_id
    WHERE a.clinician_id = ? AND date(a.scheduled_at) = date('now')
    ORDER BY a.scheduled_at
  `).all(uid);

  const stats = {
    todaysAppointments: todaysPatients.length,
    activeDiagnoses: scalar("SELECT COUNT(*) n FROM diagnoses WHERE clinician_id=? AND status='active'", uid).n,
    criticalCases: scalar("SELECT COUNT(*) n FROM diagnoses WHERE clinician_id=? AND severity='critical' AND status='active'", uid).n,
    totalPatientsSeen: scalar('SELECT COUNT(DISTINCT patient_id) n FROM diagnoses WHERE clinician_id=?', uid).n,
  };

  const criticalCases = db.prepare(`
    SELECT d.id, d.title, d.severity, d.created_at, p.id AS patient_id, p.first_name, p.last_name, p.mrn
    FROM diagnoses d JOIN patients p ON p.id = d.patient_id
    WHERE d.clinician_id = ? AND d.severity IN ('severe','critical') AND d.status='active'
    ORDER BY d.created_at DESC LIMIT 6
  `).all(uid);

  const recentDiagnoses = db.prepare(`
    SELECT d.id, d.title, d.code, d.severity, d.status, d.created_at,
           p.id AS patient_id, p.first_name, p.last_name, p.mrn
    FROM diagnoses d JOIN patients p ON p.id = d.patient_id
    WHERE d.clinician_id = ?
    ORDER BY d.created_at DESC LIMIT 8
  `).all(uid);

  // Personal weekly diagnosis trend.
  const weeklyTrend = db.prepare(`
    SELECT date(created_at) AS day, COUNT(*) AS count
    FROM diagnoses WHERE clinician_id = ? AND created_at >= date('now','-7 days')
    GROUP BY day ORDER BY day
  `).all(uid);

  res.json({ stats, todaysPatients, criticalCases, recentDiagnoses, weeklyTrend });
});

/* ─────────────────────── RECEPTION DASHBOARD ─────────────────────── */
export const receptionDashboard = asyncHandler(async (_req, res) => {
  const stats = {
    registeredToday: scalar("SELECT COUNT(*) n FROM patients WHERE date(created_at)=date('now')").n,
    inQueue: scalar("SELECT COUNT(*) n FROM appointments WHERE date(scheduled_at)=date('now') AND status IN ('waiting','scheduled')").n,
    inProgress: scalar("SELECT COUNT(*) n FROM appointments WHERE status='in_progress'").n,
    completedToday: scalar("SELECT COUNT(*) n FROM appointments WHERE date(scheduled_at)=date('now') AND status='completed'").n,
  };

  const queue = db.prepare(`
    SELECT a.id, a.scheduled_at, a.status, a.reason,
           p.first_name, p.last_name, p.mrn, p.phone,
           u.full_name AS clinician_name, u.specialty
    FROM appointments a
    JOIN patients p ON p.id = a.patient_id
    JOIN users u ON u.id = a.clinician_id
    WHERE date(a.scheduled_at)=date('now') AND a.status IN ('scheduled','waiting','in_progress')
    ORDER BY CASE a.status WHEN 'in_progress' THEN 0 WHEN 'waiting' THEN 1 ELSE 2 END, a.scheduled_at
  `).all();

  // Per-clinician load today (the doctors' schedule board).
  const doctorBoard = db.prepare(`
    SELECT u.id, u.full_name, u.specialty,
      COUNT(a.id) AS total,
      SUM(CASE WHEN a.status IN ('scheduled','waiting') THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN a.status='completed' THEN 1 ELSE 0 END) AS done
    FROM users u
    LEFT JOIN appointments a ON a.clinician_id = u.id AND date(a.scheduled_at)=date('now')
    WHERE u.role='clinician' AND u.is_active=1
    GROUP BY u.id ORDER BY u.full_name
  `).all();

  const recentRegistrations = db.prepare(
    'SELECT id, mrn, first_name, last_name, phone, created_at FROM patients ORDER BY created_at DESC LIMIT 6'
  ).all();

  res.json({ stats, queue, doctorBoard, recentRegistrations });
});
