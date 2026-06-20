import { Link } from 'react-router-dom';
import { dashboardApi } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { Avatar, EmptyState, fmtTime } from '../../components/ui.jsx';

export default function ReceptionDashboard() {
  const { data, loading, error } = useApi(() => dashboardApi.reception());
  if (loading) return <Spinner label="Panel yuklanmoqda…" />;
  if (error) return <div className="card card-pad" style={{ color: '#dc2626' }}>{error}</div>;

  const { stats, queue, doctorBoard, recentRegistrations } = data;
  const maxLoad = Math.max(1, ...doctorBoard.map((d) => d.total || 0));

  return (
    <div className="grid" style={{ gap: 22 }}>
      <div className="between flex-wrap">
        <div className="rec-stat-grid" style={{ flex: 1 }}>
          <Stat cls="b1" icon="🆕" value={stats.registeredToday} label="Bugun ro‘yxatdan o‘tgan" />
          <Stat cls="b2" icon="🔔" value={stats.inQueue} label="Navbatda kutmoqda" />
          <Stat cls="b3" icon="🩺" value={stats.inProgress} label="Hozir qabulda" />
          <Stat cls="b4" icon="✅" value={stats.completedToday} label="Bugun yakunlangan" />
        </div>
      </div>

      <div className="row flex-wrap" style={{ gap: 14 }}>
        <Link to="/reception/register" className="btn btn-primary btn-lg">➕ Yangi bemorni ro‘yxatga olish</Link>
        <Link to="/reception/appointments" className="btn btn-ghost btn-lg">📅 Qabulga yozish</Link>
        <Link to="/reception/queue" className="btn btn-ghost btn-lg">🔔 Jonli navbat</Link>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr' }}>
        {/* Live mini-queue */}
        <div className="card card-pad">
          <div className="card-head"><div className="card-title">🔔 Hozirgi navbat</div><Link to="/reception/queue" className="btn btn-ghost" style={{ padding: '6px 12px' }}>To‘liq tablo →</Link></div>
          {queue.length === 0 ? <EmptyState icon="✅" title="Navbat bo‘sh" sub="Hozircha kutayotgan bemor yo‘q" />
            : queue.slice(0, 6).map((a) => (
              <div key={a.id} className="schedule-item" style={{ borderLeft: `4px solid ${a.status === 'in_progress' ? '#f97316' : a.status === 'waiting' ? '#eab308' : '#2563eb'}` }}>
                <div className="schedule-time" style={{ color: '#2563eb' }}>{fmtTime(a.scheduled_at)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{a.first_name} {a.last_name}</div>
                  <div className="muted" style={{ fontSize: 12.5 }}>→ {a.clinician_name} · {a.specialty}</div>
                </div>
                <span className={`badge ${a.status === 'in_progress' ? 'badge-orange' : a.status === 'waiting' ? 'badge-yellow' : 'badge-blue'}`}>
                  {a.status === 'in_progress' ? 'Qabulda' : a.status === 'waiting' ? 'Navbatda' : 'Rejada'}
                </span>
              </div>
            ))}
        </div>

        {/* Doctor load board */}
        <div className="card card-pad">
          <div className="card-head"><div className="card-title">🩺 Shifokorlar jadvali (bugun)</div></div>
          {doctorBoard.map((d) => (
            <div key={d.id} className="doctor-board-item">
              <Avatar name={d.full_name} size={38} />
              <div style={{ flex: 1 }}>
                <div className="between"><span style={{ fontWeight: 600, fontSize: 14 }}>{d.full_name}</span><span className="muted" style={{ fontSize: 12.5 }}>{d.total || 0} qabul</span></div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 5 }}>{d.specialty}</div>
                <div className="load-bar"><span style={{ width: `${((d.total || 0) / maxLoad) * 100}%` }} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card card-pad">
        <div className="card-head"><div className="card-title">🆕 So‘nggi ro‘yxatdan o‘tganlar</div></div>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Bemor</th><th>MRN</th><th>Telefon</th><th>Vaqt</th></tr></thead>
            <tbody>
              {recentRegistrations.map((r) => (
                <tr key={r.id}>
                  <td><div className="row"><Avatar name={`${r.first_name} ${r.last_name}`} size={32} /><span style={{ fontWeight: 600 }}>{r.first_name} {r.last_name}</span></div></td>
                  <td className="muted" style={{ fontFamily: 'monospace', fontSize: 12.5 }}>{r.mrn}</td>
                  <td className="muted">{r.phone || '—'}</td>
                  <td className="muted">{fmtTime(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const Stat = ({ cls, icon, value, label }) => (
  <div className={`rec-stat ${cls}`}>
    <div className="v">{value}</div>
    <div className="l">{label}</div>
    <span className="big-ico">{icon}</span>
  </div>
);
