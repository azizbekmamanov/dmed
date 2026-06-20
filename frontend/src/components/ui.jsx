/* Small shared presentational helpers used across all three role areas. */

const PALETTE = ['#6366f1', '#0d9488', '#2563eb', '#db2777', '#d97706', '#7c3aed', '#0891b2', '#dc2626'];
export const colorFor = (str = '') => {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
};
export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';

export function Avatar({ name, size = 38 }) {
  return (
    <div className="avatar" style={{ background: colorFor(name), width: size, height: size, fontSize: size * 0.38 }}>
      {initials(name)}
    </div>
  );
}

const SEVERITY = {
  mild: ['badge-green', 'Yengil'],
  moderate: ['badge-yellow', 'O\'rtacha'],
  severe: ['badge-orange', 'Og\'ir'],
  critical: ['badge-red', 'Kritik'],
};
const STATUS = {
  active: ['badge-blue', 'Faol'],
  resolved: ['badge-green', 'Tuzalgan'],
  chronic: ['badge-purple', 'Surunkali'],
  inactive: ['badge-gray', 'Nofaol'],
  deceased: ['badge-gray', 'Vafot etgan'],
  scheduled: ['badge-blue', 'Rejalashtirilgan'],
  waiting: ['badge-yellow', 'Navbatda'],
  in_progress: ['badge-orange', 'Qabulda'],
  completed: ['badge-green', 'Yakunlangan'],
  cancelled: ['badge-gray', 'Bekor qilingan'],
  no_show: ['badge-red', 'Kelmadi'],
  success: ['badge-green', 'Muvaffaqiyatli'],
  failure: ['badge-red', 'Xato'],
};

export function Badge({ kind, value, label }) {
  const map = kind === 'severity' ? SEVERITY : STATUS;
  const [cls, text] = map[value] || ['badge-gray', value];
  return <span className={`badge ${cls}`}>{label || text}</span>;
}

export function EmptyState({ icon = '📭', title, sub }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <div style={{ fontWeight: 600, color: '#475569' }}>{title}</div>
      {sub && <div style={{ fontSize: 13, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

export const ROLE_LABEL = { admin: 'Administrator', clinician: 'Klinitsist', reception: 'Qabulxona' };

export const fmtDate = (s) => s ? new Date(s.includes('T') ? s : s.replace(' ', 'T')).toLocaleDateString('uz-UZ', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
export const fmtTime = (s) => s ? new Date(s.includes('T') ? s : s.replace(' ', 'T')).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }) : '—';
export const fmtDateTime = (s) => s ? `${fmtDate(s)}, ${fmtTime(s)}` : '—';

const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
export const dateParts = (s) => {
  if (!s) return { day: '—', mon: '', time: '' };
  const d = new Date(s.includes('T') ? s : s.replace(' ', 'T'));
  return {
    day: String(d.getDate()).padStart(2, '0'),
    mon: MONTHS[d.getMonth()],
    time: d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
  };
};
