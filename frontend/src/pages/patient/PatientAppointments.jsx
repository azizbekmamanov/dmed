import { portalApi } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { Badge, EmptyState, dateParts } from '../../components/ui.jsx';

function ApptCard({ a, past }) {
  const dp = dateParts(a.scheduled_at);
  return (
    <div className={`pat-appt ${past ? 'past' : ''}`}>
      <div className="pat-date" style={past ? { background: 'linear-gradient(150deg,#94a3b8,#cbd5e1)', boxShadow: 'none' } : undefined}>
        <div className="day">{dp.day}</div>
        <div className="mon">{dp.mon}</div>
        <div className="time">{dp.time}</div>
      </div>
      <div style={{ flex: 1 }}>
        <div className="pat-feature-doc" style={{ fontSize: 15 }}>{a.clinician_name}</div>
        <div className="muted" style={{ fontSize: 13 }}>{a.specialty}</div>
        {a.reason && <div style={{ fontSize: 13, marginTop: 4 }}>📝 {a.reason}</div>}
      </div>
      <Badge value={a.status} />
    </div>
  );
}

export default function PatientAppointments() {
  const { data, loading, error } = useApi(() => portalApi.appointments());
  if (loading) return <Spinner label="Qabullar yuklanmoqda…" />;
  if (error) return <div className="card card-pad" style={{ color: '#dc2626' }}>{error}</div>;

  const { upcoming, past } = data;

  return (
    <div className="grid" style={{ gap: 20 }}>
      <div>
        <div className="page-title">Qabullarim</div>
        <div className="page-sub">Kelgusi va o‘tgan tashriflaringiz</div>
      </div>

      <div className="card card-pad">
        <div className="card-head"><div className="card-title">🔜 Kelgusi qabullar</div><span className="badge badge-purple">{upcoming.length}</span></div>
        {upcoming.length === 0 ? <EmptyState icon="🗓️" title="Rejalashtirilgan qabul yo‘q" sub="Yangi qabulga yozilish uchun qabulxonaga murojaat qiling" />
          : upcoming.map((a) => <ApptCard key={a.id} a={a} />)}
      </div>

      <div className="card card-pad">
        <div className="card-head"><div className="card-title">📜 O‘tgan qabullar</div><span className="badge badge-gray">{past.length}</span></div>
        {past.length === 0 ? <EmptyState icon="📭" title="O‘tgan qabullar yo‘q" />
          : past.map((a) => <ApptCard key={a.id} a={a} past />)}
      </div>
    </div>
  );
}
