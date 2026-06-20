import { Link } from 'react-router-dom';
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { dashboardApi } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Spinner from '../../components/Spinner.jsx';
import { Avatar, Badge, EmptyState, fmtTime, fmtDate } from '../../components/ui.jsx';

const SEV_COLOR = { mild: '#22c55e', moderate: '#eab308', severe: '#f97316', critical: '#ef4444' };

export default function ClinicianDashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useApi(() => dashboardApi.clinician());
  if (loading) return <Spinner label="Ish stoli yuklanmoqda…" />;
  if (error) return <div className="card card-pad" style={{ color: '#dc2626' }}>{error}</div>;

  const { stats, todaysPatients, criticalCases, recentDiagnoses, weeklyTrend } = data;
  const trend = weeklyTrend.map((t) => ({ day: t.day.slice(5), count: t.count }));

  return (
    <div className="grid" style={{ gap: 22 }}>
      <div>
        <div className="clin-greeting">Assalomu alaykum, {user?.fullName?.replace('Dr. ', 'Dr. ')} 👋</div>
        <div className="muted">Bugungi ish kuningizning umumiy ko‘rinishi</div>
      </div>

      <div className="clin-chip-row">
        <Chip icon="📅" bg="#ccfbf1" color="#0d9488" value={stats.todaysAppointments} label="Bugungi qabullar" />
        <Chip icon="📋" bg="#dbeafe" color="#2563eb" value={stats.activeDiagnoses} label="Faol tashxislar" />
        <Chip icon="🚨" bg="#fee2e2" color="#dc2626" value={stats.criticalCases} label="Og‘ir holatlar" />
        <Chip icon="👥" bg="#ede9fe" color="#7c3aed" value={stats.totalPatientsSeen} label="Jami bemorlar" />
      </div>

      <div className="clin-split">
        {/* LEFT — today's schedule timeline */}
        <div className="card card-pad">
          <div className="card-head"><div className="card-title">🗓️ Bugungi jadval</div></div>
          {todaysPatients.length === 0 ? <EmptyState icon="☕" title="Bugun qabul yo‘q" sub="Dam oling yoki bemor tarixlarini ko‘rib chiqing" />
            : todaysPatients.map((p) => (
              <Link key={p.appointment_id} to={`/clinician/patients/${p.patient_id}`} className="schedule-item">
                <div className="schedule-time">{fmtTime(p.scheduled_at)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{p.first_name} {p.last_name}</div>
                  <div className="muted" style={{ fontSize: 12.5 }}>{p.reason || 'Qabul'}</div>
                </div>
                <Badge value={p.status} />
              </Link>
            ))}
        </div>

        {/* RIGHT — clinical focus */}
        <div className="grid" style={{ gap: 22 }}>
          <div className="card card-pad">
            <div className="card-head">
              <div className="card-title" style={{ color: '#dc2626' }}>🚨 Og‘ir holatlar — diqqat talab etadi</div>
            </div>
            {criticalCases.length === 0 ? <EmptyState icon="✅" title="Og‘ir holatlar yo‘q" sub="Hozircha kritik tashxis qayd etilmagan" />
              : criticalCases.map((c) => (
                <Link key={c.id} to={`/clinician/patients/${c.patient_id}`} className="critical-card row" style={{ justifyContent: 'space-between' }}>
                  <div className="row">
                    <Avatar name={`${c.first_name} ${c.last_name}`} size={40} />
                    <div>
                      <div style={{ fontWeight: 700 }}>{c.first_name} {c.last_name}</div>
                      <div className="muted" style={{ fontSize: 13 }}>{c.title}</div>
                    </div>
                  </div>
                  <Badge kind="severity" value={c.severity} />
                </Link>
              ))}
          </div>

          <div className="card card-pad">
            <div className="card-head"><div className="card-title">📈 Haftalik tashxis dinamikasi</div></div>
            {trend.length === 0 ? <div className="muted" style={{ fontSize: 13 }}>Maʼlumot yetarli emas</div> : (
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={trend} margin={{ left: -28, right: 8, top: 6 }}>
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" name="Tashxislar" stroke="#0d9488" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="card card-pad">
        <div className="card-head"><div className="card-title">🕑 So‘nggi qo‘yilgan tashxislar</div><Link to="/clinician/diagnoses" className="btn btn-ghost" style={{ padding: '6px 12px' }}>Barchasi →</Link></div>
        {recentDiagnoses.length === 0 ? <EmptyState icon="📋" title="Tashxislar yo‘q" /> :
          recentDiagnoses.map((d) => (
            <Link key={d.id} to={`/clinician/patients/${d.patient_id}`} className="feed-item" style={{ alignItems: 'center' }}>
              <span className="feed-dot" style={{ background: SEV_COLOR[d.severity] }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{d.title} {d.code && <span className="muted" style={{ fontWeight: 400 }}>· {d.code}</span>}</div>
                <div className="muted" style={{ fontSize: 12.5 }}>{d.first_name} {d.last_name} · {fmtDate(d.created_at)}</div>
              </div>
              <Badge value={d.status} />
            </Link>
          ))}
      </div>
    </div>
  );
}

const Chip = ({ icon, bg, color, value, label }) => (
  <div className="clin-chip">
    <div className="ico" style={{ background: bg, color }}>{icon}</div>
    <div><div className="v">{value}</div><div className="l">{label}</div></div>
  </div>
);
