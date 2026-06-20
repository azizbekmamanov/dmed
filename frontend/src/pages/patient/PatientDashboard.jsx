import { Link } from 'react-router-dom';
import { portalApi } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { Avatar, Badge, EmptyState, fmtDate, dateParts } from '../../components/ui.jsx';

const SEV_COLOR = { mild: '#22c55e', moderate: '#eab308', severe: '#f97316', critical: '#ef4444' };

export default function PatientDashboard() {
  const { data, loading, error } = useApi(() => portalApi.dashboard());
  if (loading) return <Spinner label="Yuklanmoqda…" />;
  if (error) return <div className="card card-pad" style={{ color: '#dc2626' }}>{error}</div>;

  const { patient, stats, nextAppointment, activeDiagnoses } = data;
  const dp = nextAppointment ? dateParts(nextAppointment.scheduled_at) : null;

  return (
    <div className="grid" style={{ gap: 20 }}>
      {/* Personal hero */}
      <div className="pat-hero">
        <div className="pat-hero-avatar">
          <span className="ring"><Avatar name={patient.fullName} size={66} /></span>
        </div>
        <div className="pat-hero-text">
          <div className="pat-hero-hi">Assalomu alaykum, {patient.fullName.split(' ')[0]}! 👋</div>
          <div className="pat-hero-sub">Sog‘lig‘ingizga oid barcha ma'lumotlar shu yerda — xavfsiz va faqat sizga ko‘rinadi 🔒</div>
        </div>
        <div className="pat-hero-chips">
          <span className="pat-vchip"><span className="em">🩸</span><span><small>Qon guruhi</small>{patient.bloodType || '—'}</span></span>
          <span className="pat-vchip"><span className="em">{patient.allergies ? '⚠️' : '✅'}</span><span><small>Allergiya</small>{patient.allergies || 'Yo‘q'}</span></span>
          <span className="pat-vchip"><span className="em">🪪</span><span><small>Karta raqami</small><span style={{ fontFamily: 'monospace', fontSize: 12.5 }}>{patient.mrn}</span></span></span>
        </div>
      </div>

      {/* Stats */}
      <div className="pat-stat-grid">
        <PStat cls="v1" icon="📋" value={stats.totalDiagnoses} label="Jami tashxislar" />
        <PStat cls="v2" icon="🩺" value={stats.activeDiagnoses} label="Faol tashxislar" />
        <PStat cls="v3" icon="📅" value={stats.upcomingAppointments} label="Kelgusi qabullar" />
        <PStat cls="v4" icon="✅" value={stats.totalVisits} label="Tashriflar soni" />
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
        {/* Next appointment */}
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: 14 }}>📅 Keyingi qabulingiz</div>
          {nextAppointment ? (
            <div className="pat-feature">
              <div className="pat-date">
                <div className="day">{dp.day}</div>
                <div className="mon">{dp.mon}</div>
                <div className="time">{dp.time}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div className="pat-feature-doc">{nextAppointment.clinician_name}</div>
                <div className="muted">{nextAppointment.specialty}</div>
                {nextAppointment.reason && <div style={{ marginTop: 8, fontSize: 13.5 }}>📝 {nextAppointment.reason}</div>}
                <div style={{ marginTop: 10 }}><Badge value={nextAppointment.status} /></div>
              </div>
            </div>
          ) : <EmptyState icon="🗓️" title="Rejalashtirilgan qabul yo‘q" sub="Qabulga yozilish uchun klinika qabulxonasiga murojaat qiling" />}
        </div>

        {/* Active diagnoses */}
        <div className="card card-pad">
          <div className="card-head"><div className="card-title">🩺 Faol tashxislar</div><Link to="/portal/records" className="btn btn-ghost" style={{ padding: '6px 12px' }}>Barchasi →</Link></div>
          {activeDiagnoses.length === 0 ? <EmptyState icon="💚" title="Faol tashxis yo‘q" sub="Sog‘lig‘ingiz yaxshi holatda!" />
            : activeDiagnoses.map((d) => (
              <div key={d.id} className="pat-dx">
                <span className="pat-dx-bar" style={{ background: SEV_COLOR[d.severity] }} />
                <div style={{ flex: 1 }}>
                  <div className="pat-dx-title">{d.title} {d.code && <span className="muted" style={{ fontWeight: 400 }}>· {d.code}</span>}</div>
                  <div className="pat-dx-meta">👨‍⚕️ {d.clinician_name || '—'} · {fmtDate(d.created_at)}</div>
                </div>
                <Badge kind="severity" value={d.severity} />
              </div>
            ))}
        </div>
      </div>

      {/* Friendly health reminder */}
      <div className="card card-pad" style={{ background: 'linear-gradient(120deg,#faf5ff,#fdf2f8)', display: 'flex', gap: 14, alignItems: 'center' }}>
        <span style={{ fontSize: 30 }}>💡</span>
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text-strong)' }}>Sog‘liq eslatmasi</div>
          <div className="muted" style={{ fontSize: 13.5 }}>Dorilaringizni shifokor tavsiyasiga ko‘ra muntazam qabul qiling va rejadagi qabullarni o‘tkazib yubormang.</div>
        </div>
      </div>
    </div>
  );
}

const PStat = ({ cls, icon, value, label }) => (
  <div className={`pat-stat ${cls}`}>
    <div className="ic">{icon}</div>
    <div className="v">{value}</div>
    <div className="l">{label}</div>
  </div>
);
