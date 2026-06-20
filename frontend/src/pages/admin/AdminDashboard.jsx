import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { dashboardApi } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { Badge, fmtDateTime } from '../../components/ui.jsx';

const SEV_COLORS = { mild: '#22c55e', moderate: '#eab308', severe: '#f97316', critical: '#ef4444' };
const SEV_LABEL = { mild: 'Yengil', moderate: 'O‘rtacha', severe: 'Og‘ir', critical: 'Kritik' };

function Kpi({ label, value, icon, glow, foot }) {
  return (
    <div className="kpi" style={{ '--kpi-glow': glow }}>
      <span className="kpi-ico">{icon}</span>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {foot && <div className="kpi-foot muted">{foot}</div>}
    </div>
  );
}

export default function AdminDashboard() {
  const { data, loading, error } = useApi(() => dashboardApi.admin());
  if (loading) return <Spinner label="Boshqaruv paneli yuklanmoqda…" />;
  if (error) return <div className="card card-pad" style={{ color: '#dc2626' }}>{error}</div>;

  const { counts, charts, recentAudit, system } = data;
  const growth = charts.growth.map((g) => ({ month: g.month.slice(5), patients: g.patients }));
  const severity = charts.severity.map((s) => ({ name: SEV_LABEL[s.severity] || s.severity, value: s.count, key: s.severity }));
  const activity = charts.activity.map((a) => ({ day: a.day.slice(5), events: a.events }));
  const uptimeH = Math.floor(system.uptimeSec / 3600);
  const uptimeM = Math.floor((system.uptimeSec % 3600) / 60);

  return (
    <div className="grid" style={{ gap: 22 }}>
      <div className="kpi-grid">
        <Kpi label="Jami foydalanuvchilar" value={counts.users} icon="👥" glow="#eef2ff" foot={`${counts.admins} admin · ${counts.reception} qabulxona`} />
        <Kpi label="Shifokorlar" value={counts.clinicians} icon="🩺" glow="#ccfbf1" foot="Faol klinitsistlar" />
        <Kpi label="Bemorlar" value={counts.patients} icon="🏥" glow="#dbeafe" foot="Reestrda" />
        <Kpi label="Tashxislar" value={counts.diagnoses} icon="📋" glow="#fce7f3" foot={`${counts.activeDiagnoses} ta faol`} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card card-pad">
          <div className="card-head">
            <div><div className="card-title">Bemorlar o‘sishi</div><div className="card-sub">So‘nggi 6 oy</div></div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={growth} margin={{ left: -18, right: 8 }}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip />
              <Area type="monotone" dataKey="patients" name="Bemorlar" stroke="#6366f1" strokeWidth={2.5} fill="url(#g1)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card card-pad">
          <div className="card-head"><div className="card-title">Tashxislar og‘irligi</div></div>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={severity} dataKey="value" nameKey="name" innerRadius={56} outerRadius={88} paddingAngle={3}>
                {severity.map((s) => <Cell key={s.key} fill={SEV_COLORS[s.key] || '#94a3b8'} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="row flex-wrap" style={{ justifyContent: 'center', gap: 12 }}>
            {severity.map((s) => (
              <span key={s.key} className="row" style={{ gap: 6, fontSize: 12.5 }}>
                <span className="badge-dot" style={{ background: SEV_COLORS[s.key] }} /> {s.name} ({s.value})
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
        <div className="card card-pad">
          <div className="card-head"><div><div className="card-title">Tizim faolligi</div><div className="card-sub">So‘nggi 7 kun · audit hodisalari</div></div></div>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={activity} margin={{ left: -18, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="events" name="Hodisalar" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={26} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: 14 }}>Tizim holati</div>
          <div className="grid" style={{ gap: 12 }}>
            <HealthRow label="Maʼlumotlar bazasi" value="Onlayn" ok />
            <HealthRow label="Faol sessiyalar" value={system.activeSessions} />
            <HealthRow label="Ishlash vaqti" value={`${uptimeH}s ${uptimeM}d`} />
            <HealthRow label="Muvaffaqiyatsiz loginlar (24s)" value={system.failedLogins24h} warn={system.failedLogins24h > 0} />
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="card-head"><div className="card-title">So‘nggi audit yozuvlari</div></div>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Foydalanuvchi</th><th>Rol</th><th>Amal</th><th>Holat</th><th>Vaqt</th></tr></thead>
            <tbody>
              {recentAudit.map((a) => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 600 }}>{a.actor_name || '—'}</td>
                  <td className="muted">{a.actor_role || '—'}</td>
                  <td><span className="badge badge-gray">{a.action}</span></td>
                  <td><Badge value={a.status} /></td>
                  <td className="muted">{fmtDateTime(a.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function HealthRow({ label, value, ok, warn }) {
  return (
    <div className="between" style={{ padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
      <span className="muted" style={{ fontSize: 13.5 }}>{label}</span>
      <span className={`badge ${ok ? 'badge-green' : warn ? 'badge-red' : 'badge-blue'}`}>{value}</span>
    </div>
  );
}
