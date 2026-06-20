import db from '../config/db.js';
import { initSchema } from './schema.js';
import { hashPassword } from '../utils/password.js';
import { nanoid } from 'nanoid';
import logger from '../utils/logger.js';

/* ── Helpers ──────────────────────────────────────────────────────── */
const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rint = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pad = (n) => String(n).padStart(2, '0');

const isoDaysAgo = (days, hour = 9, min = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, min, 0, 0);
  return d.toISOString().slice(0, 19).replace('T', ' ');
};
const todayAt = (hour, min = 0) => {
  const d = new Date();
  d.setHours(hour, min, 0, 0);
  return d.toISOString().slice(0, 19).replace('T', ' ');
};
const dob = (ageMin, ageMax) => {
  const y = new Date().getFullYear() - rint(ageMin, ageMax);
  return `${y}-${pad(rint(1, 12))}-${pad(rint(1, 28))}`;
};

/* ── Reference data (Uzbek / Tashkent context) ───────────────────── */
const MALE = ['Akmal', 'Sardor', 'Jasur', 'Bobur', 'Otabek', 'Aziz', 'Sherzod', 'Rustam', 'Bekzod', 'Shavkat', 'Doniyor', 'Ulug\'bek', 'Farrux', 'Javohir', 'Sanjar'];
const FEMALE = ['Madina', 'Nilufar', 'Gulnora', 'Dilnoza', 'Sevara', 'Zarina', 'Malika', 'Kamola', 'Shahnoza', 'Feruza', 'Nigora', 'Dilfuza', 'Rayhona', 'Muqaddas', 'Ozoda'];
const SURNAMES = ['Karimov', 'Yusupov', 'Rashidov', 'Tursunov', 'Abdullayev', 'Saidov', 'Ergashev', 'Nazarov', 'Qodirov', 'Ibragimov', 'Sharipov', 'Yo\'ldoshev', 'Mirzayev', 'Hasanov', 'Tojiboyev'];
const DISTRICTS = ['Yunusobod tumani', 'Chilonzor tumani', 'Mirzo Ulug\'bek tumani', 'Yakkasaroy tumani', 'Shayxontohur tumani', 'Olmazor tumani', 'Sergeli tumani', 'Uchtepa tumani'];
const STREETS = ['Amir Temur ko\'chasi', 'Bobur ko\'chasi', 'Navoiy ko\'chasi', 'Mustaqillik ko\'chasi', 'Buyuk Ipak Yo\'li', 'Shota Rustaveli ko\'chasi', 'Farobiy ko\'chasi'];
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const ALLERGY = [null, null, null, 'Penitsillin', 'Yong\'oq', 'Asalari chaqishi', 'Laktoza', 'Aspirin', 'Chang'];

const DIAGNOSES = [
  { code: 'I10', title: 'Essensial (birlamchi) gipertenziya', severity: 'moderate' },
  { code: 'E11', title: 'Qandli diabet, 2-tip', severity: 'severe' },
  { code: 'J45', title: 'Bronxial astma', severity: 'moderate' },
  { code: 'J18.9', title: 'Pnevmoniya (aniqlanmagan)', severity: 'severe' },
  { code: 'K29.7', title: 'Surunkali gastrit', severity: 'mild' },
  { code: 'M54.5', title: 'Bel sohasidagi og\'riq (lumbalgiya)', severity: 'mild' },
  { code: 'I20.0', title: 'Beqaror stenokardiya', severity: 'critical' },
  { code: 'N39.0', title: 'Siydik yo\'llari infeksiyasi', severity: 'moderate' },
  { code: 'E78.5', title: 'Giperlipidemiya', severity: 'mild' },
  { code: 'I63.9', title: 'Miya insulti (ishemik)', severity: 'critical' },
  { code: 'A09', title: 'O\'tkir gastroenterit', severity: 'moderate' },
  { code: 'J03.9', title: 'O\'tkir tonzillit', severity: 'mild' },
  { code: 'G43.9', title: 'Migren', severity: 'moderate' },
  { code: 'E05.9', title: 'Tireotoksikoz (gipertireoz)', severity: 'moderate' },
  { code: 'I50.9', title: 'Yurak yetishmovchiligi', severity: 'severe' },
];
const REASONS = ['Rejali ko\'rik', 'Qon bosimi shikoyati', 'Ko\'krak og\'rig\'i', 'Yo\'tal va isitma', 'Bosh og\'rig\'i', 'Qorin og\'rig\'i', 'Nafas qisishi', 'Takroriy konsultatsiya', 'Analiz natijalari', 'Vaksinatsiya'];

/* ── Seed routine ─────────────────────────────────────────────────── */
export async function seed({ force = false } = {}) {
  initSchema();

  const existing = db.prepare('SELECT COUNT(*) n FROM users').get().n;
  if (existing > 0 && !force) {
    logger.info('Seed skipped — database already populated.');
    return false;
  }
  if (force) {
    db.exec('DELETE FROM audit_logs; DELETE FROM appointments; DELETE FROM diagnoses; DELETE FROM refresh_tokens; DELETE FROM patients; DELETE FROM users;');
  }

  const pw = {
    admin: await hashPassword('Admin@123'),
    clinician: await hashPassword('Doctor@123'),
    reception: await hashPassword('Reception@123'),
  };

  const insUser = db.prepare(`
    INSERT INTO users (full_name, username, email, password_hash, role, specialty, phone)
    VALUES (@full_name, @username, @email, @password_hash, @role, @specialty, @phone)
  `);

  const adminId = insUser.run({
    full_name: 'Aziz Karimov', username: 'admin', email: 'admin@dmed.uz',
    password_hash: pw.admin, role: 'admin', specialty: null, phone: '+998 90 100 00 01',
  }).lastInsertRowid;

  const clinicians = [
    { full_name: 'Dr. Madina Yusupova', username: 'dr.madina', email: 'madina@dmed.uz', specialty: 'Kardiolog' },
    { full_name: 'Dr. Sardor Tursunov', username: 'dr.sardor', email: 'sardor@dmed.uz', specialty: 'Nevrolog' },
    { full_name: 'Dr. Nilufar Saidova', username: 'dr.nilufar', email: 'nilufar@dmed.uz', specialty: 'Terapevt' },
    { full_name: 'Dr. Bobur Rashidov', username: 'dr.bobur', email: 'bobur@dmed.uz', specialty: 'Pulmonolog' },
  ].map((c, i) => insUser.run({
    ...c, password_hash: pw.clinician, role: 'clinician', phone: `+998 90 200 00 0${i + 1}`,
  }).lastInsertRowid);

  const receptionists = [
    { full_name: 'Dilnoza Abdullayeva', username: 'reception', email: 'reception@dmed.uz' },
    { full_name: 'Sevara Ergasheva', username: 'reception2', email: 'reception2@dmed.uz' },
  ].map((r, i) => insUser.run({
    ...r, password_hash: pw.reception, role: 'reception', specialty: null, phone: `+998 90 300 00 0${i + 1}`,
  }).lastInsertRowid);

  /* ── Patients ── */
  const insPatient = db.prepare(`
    INSERT INTO patients (mrn, first_name, last_name, dob, gender, phone, address, blood_type, allergies, emergency_contact, status, registered_by, user_id, created_at)
    VALUES (@mrn, @first_name, @last_name, @dob, @gender, @phone, @address, @blood_type, @allergies, @emergency_contact, 'active', @registered_by, @user_id, @created_at)
  `);

  const patientIds = [];

  /* Demo patient WITH a portal account (username: bemor / Bemor@123). */
  const demoUserId = insUser.run({
    full_name: 'Jasur Abdullayev', username: 'bemor', email: 'bemor@patient.dmed.uz',
    password_hash: await hashPassword('Bemor@123'), role: 'patient', specialty: null, phone: '+998 90 777 88 99',
  }).lastInsertRowid;

  const demoPatientId = insPatient.run({
    mrn: 'MRN-2026-DEMO0001',
    first_name: 'Jasur', last_name: 'Abdullayev',
    dob: '1989-04-12', gender: 'male',
    phone: '+998 90 777 88 99',
    address: 'Toshkent, Yunusobod tumani, Amir Temur ko‘chasi, 24-uy',
    blood_type: 'O+', allergies: 'Penitsillin',
    emergency_contact: '+998 90 111 22 33',
    registered_by: rnd(receptionists), user_id: demoUserId,
    created_at: isoDaysAgo(140, 10, 30),
  }).lastInsertRowid;
  patientIds.push(demoPatientId);
  for (let i = 0; i < 36; i++) {
    const gender = Math.random() > 0.5 ? 'male' : 'female';
    const first = gender === 'male' ? rnd(MALE) : rnd(FEMALE);
    const last = rnd(SURNAMES) + (gender === 'female' ? 'a' : '');
    const id = insPatient.run({
      mrn: `MRN-2026-${nanoid(8).toUpperCase()}`,
      first_name: first,
      last_name: last,
      dob: dob(1, 85),
      gender,
      phone: `+998 9${rint(0, 9)} ${rint(100, 999)} ${rint(10, 99)} ${rint(10, 99)}`,
      address: `Toshkent, ${rnd(DISTRICTS)}, ${rnd(STREETS)}, ${rint(1, 120)}-uy`,
      blood_type: rnd(BLOOD),
      allergies: rnd(ALLERGY),
      emergency_contact: `+998 9${rint(0, 9)} ${rint(100, 999)} ${rint(10, 99)} ${rint(10, 99)}`,
      registered_by: rnd(receptionists),
      user_id: null,
      created_at: isoDaysAgo(rint(0, 170), rint(8, 17), rint(0, 59)),
    }).lastInsertRowid;
    patientIds.push(id);
  }

  /* ── Diagnoses ── */
  const insDiag = db.prepare(`
    INSERT INTO diagnoses (patient_id, clinician_id, code, title, description, severity, status, created_at)
    VALUES (@patient_id, @clinician_id, @code, @title, @description, @severity, @status, @created_at)
  `);
  for (const pid of patientIds) {
    const count = rint(0, 3);
    for (let j = 0; j < count; j++) {
      const d = rnd(DIAGNOSES);
      insDiag.run({
        patient_id: pid,
        clinician_id: rnd(clinicians),
        code: d.code,
        title: d.title,
        description: `Bemor shikoyatlari va ko'rik natijalari asosida qo'yilgan tashxis. Kuzatuv davom etmoqda.`,
        severity: d.severity,
        status: rnd(['active', 'active', 'resolved', 'chronic']),
        created_at: isoDaysAgo(rint(0, 120), rint(8, 17), rint(0, 59)),
      });
    }
  }

  // Guaranteed clinical history for the demo portal patient.
  insDiag.run({ patient_id: demoPatientId, clinician_id: clinicians[0], code: 'I10', title: 'Essensial gipertenziya', description: 'Qon bosimi nazorat ostida. Kuniga 1 mahal dori qabul qilish tavsiya etiladi.', severity: 'moderate', status: 'chronic', created_at: isoDaysAgo(120, 11) });
  insDiag.run({ patient_id: demoPatientId, clinician_id: clinicians[2], code: 'E78.5', title: 'Giperlipidemiya', description: 'Xolesterin darajasi biroz yuqori. Parhez tavsiya qilindi.', severity: 'mild', status: 'active', created_at: isoDaysAgo(40, 14) });
  insDiag.run({ patient_id: demoPatientId, clinician_id: clinicians[0], code: 'J03.9', title: 'O‘tkir tonzillit', description: 'Antibiotik kursi tayinlandi, 7 kun.', severity: 'moderate', status: 'resolved', created_at: isoDaysAgo(15, 9) });

  /* ── Appointments (incl. today's queue) ── */
  const insAppt = db.prepare(`
    INSERT INTO appointments (patient_id, clinician_id, scheduled_at, reason, status, created_by, created_at)
    VALUES (@patient_id, @clinician_id, @scheduled_at, @reason, @status, @created_by, @created_at)
  `);

  // Demo patient: one upcoming + two completed visits.
  insAppt.run({ patient_id: demoPatientId, clinician_id: clinicians[0], scheduled_at: isoDaysAgo(-3, 10, 30), reason: 'Qon bosimi nazorati', status: 'scheduled', created_by: rnd(receptionists), created_at: isoDaysAgo(5) });
  insAppt.run({ patient_id: demoPatientId, clinician_id: clinicians[2], scheduled_at: isoDaysAgo(15, 9, 0), reason: 'Tomoq og‘rig‘i', status: 'completed', created_by: rnd(receptionists), created_at: isoDaysAgo(16) });
  insAppt.run({ patient_id: demoPatientId, clinician_id: clinicians[0], scheduled_at: isoDaysAgo(40, 14, 0), reason: 'Rejali ko‘rik', status: 'completed', created_by: rnd(receptionists), created_at: isoDaysAgo(41) });

  // Today's live queue.
  const todayStatuses = ['completed', 'completed', 'in_progress', 'waiting', 'waiting', 'scheduled', 'scheduled', 'scheduled'];
  let hour = 9;
  for (let i = 0; i < 12; i++) {
    insAppt.run({
      patient_id: rnd(patientIds),
      clinician_id: rnd(clinicians),
      scheduled_at: todayAt(hour, rnd([0, 15, 30, 45])),
      reason: rnd(REASONS),
      status: i < todayStatuses.length ? todayStatuses[i] : 'scheduled',
      created_by: rnd(receptionists),
      created_at: isoDaysAgo(rint(0, 3)),
    });
    if (i % 2 === 1) hour++;
  }
  // Past & future appointments for history.
  for (let i = 0; i < 40; i++) {
    const past = Math.random() > 0.4;
    insAppt.run({
      patient_id: rnd(patientIds),
      clinician_id: rnd(clinicians),
      scheduled_at: past ? isoDaysAgo(rint(1, 60), rint(9, 16)) : isoDaysAgo(-rint(1, 14), rint(9, 16)),
      reason: rnd(REASONS),
      status: past ? rnd(['completed', 'completed', 'no_show', 'cancelled']) : 'scheduled',
      created_by: rnd(receptionists),
      created_at: isoDaysAgo(rint(0, 60)),
    });
  }

  /* ── Seed audit trail ── */
  const insAudit = db.prepare(`
    INSERT INTO audit_logs (user_id, actor_name, actor_role, action, entity, status, created_at)
    VALUES (@user_id, @actor_name, @actor_role, @action, @entity, @status, @created_at)
  `);
  const allUsers = db.prepare('SELECT id, full_name, role FROM users').all();
  for (let i = 0; i < 25; i++) {
    const u = rnd(allUsers);
    insAudit.run({
      user_id: u.id, actor_name: u.full_name, actor_role: u.role,
      action: rnd(['LOGIN', 'LOGIN', 'CREATE_PATIENT', 'CREATE_DIAGNOSIS', 'UPDATE_PATIENT', 'CREATE_APPOINTMENT', 'LOGOUT']),
      entity: 'system',
      status: Math.random() > 0.92 ? 'failure' : 'success',
      created_at: isoDaysAgo(rint(0, 7), rint(8, 19), rint(0, 59)),
    });
  }

  logger.info(`Seeded: 1 admin, ${clinicians.length} clinicians, ${receptionists.length} reception, ${patientIds.length} patients.`);
  return true;
}

/** Boot-time helper: seed only when empty. */
export function ensureSeed() {
  try {
    const n = db.prepare('SELECT COUNT(*) n FROM users').get().n;
    if (n === 0) return seed();
  } catch {
    return seed();
  }
  return false;
}

// Allow `npm run seed` to force a reseed.
if (import.meta.url === `file://${process.argv[1]}`) {
  seed({ force: process.argv.includes('--force') }).then(() => process.exit(0));
}
