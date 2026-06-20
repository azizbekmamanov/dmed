import { useState, useEffect } from 'react';
import { appointmentApi } from '../../api/endpoints.js';
import { useApi, apiError } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { useToast } from '../../components/Toast.jsx';
import { EmptyState, fmtTime } from '../../components/ui.jsx';

const COLUMNS = [
  { key: 'scheduled', title: 'Rejalashtirilgan', color: '#2563eb', next: 'waiting', nextLabel: 'Navbatga' },
  { key: 'waiting', title: 'Navbatda', color: '#eab308', next: 'in_progress', nextLabel: 'Qabulga' },
  { key: 'in_progress', title: 'Qabulda', color: '#f97316', next: 'completed', nextLabel: 'Yakunlash' },
  { key: 'completed', title: 'Yakunlangan', color: '#059669', next: null },
];

export default function ReceptionQueue() {
  const toast = useToast();
  const today = new Date().toISOString().slice(0, 10);
  const { data, loading, error, refetch } = useApi(() => appointmentApi.list({ date: today, scope: 'all' }), [today]);

  // Local mirror so we can update optimistically WITHOUT a full-screen reload.
  const [items, setItems] = useState([]);
  useEffect(() => { if (data?.data) setItems(data.data); }, [data]);

  const changeStatus = async (appt, status, note) => {
    const prev = items;
    // Optimistic: move the card instantly with a smooth animation.
    setItems((list) => list.map((a) => (a.id === appt.id ? { ...a, status } : a)));
    try {
      await appointmentApi.setStatus(appt.id, status);
      if (note) toast.success(note);
      refetch({ silent: true }); // re-sync quietly in the background
    } catch (e) {
      setItems(prev); // revert on failure
      toast.error(apiError(e));
    }
  };

  if (loading) return <Spinner label="Navbat yuklanmoqda…" />;
  if (error) return <div className="card card-pad" style={{ color: '#dc2626' }}>{error}</div>;

  const byStatus = (k) => items.filter((a) => a.status === k);
  const total = items.length;

  return (
    <div className="grid" style={{ gap: 18 }}>
      <div className="between flex-wrap">
        <div className="muted">📍 Bugun · {total} ta qabul · jonli holat tablosi</div>
        <button className="btn btn-ghost" onClick={() => refetch({ silent: true })}>🔄 Yangilash</button>
      </div>

      <div className="queue-board">
        {COLUMNS.map((col) => {
          const list = byStatus(col.key);
          return (
            <div key={col.key} className="queue-col">
              <div className="queue-col-head">
                <span className="row" style={{ gap: 8 }}><span className="badge-dot" style={{ background: col.color }} /> {col.title}</span>
                <span className="badge badge-gray">{list.length}</span>
              </div>
              {list.length === 0 ? <div className="muted" style={{ fontSize: 12.5, textAlign: 'center', padding: 14 }}>Bo‘sh</div>
                : list.map((a) => (
                  <div key={a.id} className="queue-card queue-card-anim" style={{ '--qc': col.color }}>
                    <div className="qname">{a.first_name} {a.last_name}</div>
                    <div className="qmeta">🕒 {fmtTime(a.scheduled_at)} · {a.clinician_name}</div>
                    {a.reason && <div className="qmeta">📝 {a.reason}</div>}
                    {col.next && (
                      <div className="queue-actions">
                        <button className="btn btn-primary" onClick={() => changeStatus(a, col.next, 'Holat yangilandi')}>{col.nextLabel} →</button>
                        {col.key !== 'in_progress' && (
                          <button className="btn btn-danger" title="Kelmadi" onClick={() => changeStatus(a, 'no_show', 'Kelmadi deb belgilandi')}>✕</button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          );
        })}
      </div>

      {total === 0 && <div className="card card-pad"><EmptyState icon="📭" title="Bugun uchun qabul yo‘q" sub="Qabullar bo‘limidan yangi qabul qo‘shing" /></div>}
    </div>
  );
}
