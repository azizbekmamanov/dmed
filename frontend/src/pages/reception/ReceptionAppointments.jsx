import { useState, useEffect } from 'react';
import { appointmentApi, userApi, patientApi } from '../../api/endpoints.js';
import { useApi, apiError } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import Modal from '../../components/Modal.jsx';
import { useToast } from '../../components/Toast.jsx';
import { Avatar, Badge, EmptyState, fmtDateTime } from '../../components/ui.jsx';

export default function ReceptionAppointments() {
  const toast = useToast();
  const [date, setDate] = useState('');
  const { data, loading, error, refetch } = useApi(() => appointmentApi.list({ date: date || undefined, scope: 'all' }), [date]);
  const [open, setOpen] = useState(false);

  return (
    <div className="grid">
      <div className="card card-pad">
        <div className="between flex-wrap" style={{ gap: 12 }}>
          <div className="row" style={{ gap: 10 }}>
            <div><div className="card-title">Qabullar</div><div className="card-sub">Rejalashtirish va boshqarish</div></div>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: 170 }} />
            {date && <button className="btn btn-ghost" onClick={() => setDate('')}>Tozalash</button>}
            <button className="btn btn-primary" onClick={() => setOpen(true)}>+ Yangi qabul</button>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? <Spinner /> : error ? <div className="card-pad" style={{ color: '#dc2626' }}>{error}</div>
          : data.data.length === 0 ? <EmptyState icon="📅" title="Qabul topilmadi" />
          : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Bemor</th><th>Shifokor</th><th>Sabab</th><th>Vaqt</th><th>Holat</th></tr></thead>
              <tbody>
                {data.data.map((a) => (
                  <tr key={a.id}>
                    <td><div className="row"><Avatar name={`${a.first_name} ${a.last_name}`} size={32} /><div><div style={{ fontWeight: 600 }}>{a.first_name} {a.last_name}</div><div className="muted" style={{ fontSize: 12 }}>{a.phone || a.mrn}</div></div></div></td>
                    <td>{a.clinician_name}<div className="muted" style={{ fontSize: 12 }}>{a.specialty}</div></td>
                    <td className="muted">{a.reason || '—'}</td>
                    <td className="muted">{fmtDateTime(a.scheduled_at)}</td>
                    <td><Badge value={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && <NewAppointment onClose={() => setOpen(false)} onSaved={() => { setOpen(false); refetch({ silent: true }); toast.success('Qabul yaratildi'); }} onError={(m) => toast.error(m)} />}
    </div>
  );
}

function NewAppointment({ onClose, onSaved, onError }) {
  const [clinicians, setClinicians] = useState([]);
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [patient, setPatient] = useState(null);
  const [clinicianId, setClinicianId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { userApi.clinicians().then((r) => setClinicians(r.data.data)).catch(() => {}); }, []);

  // Debounced patient search.
  useEffect(() => {
    if (!q || patient) { setResults([]); return; }
    const t = setTimeout(async () => {
      try { const { data } = await patientApi.list({ q, limit: 6 }); setResults(data.data); }
      catch { setResults([]); }
    }, 250);
    return () => clearTimeout(t);
  }, [q, patient]);

  const save = async () => {
    if (!patient) return setErr('Bemorni tanlang');
    if (!clinicianId) return setErr('Shifokorni tanlang');
    if (!scheduledAt) return setErr('Sana va vaqtni kiriting');
    setBusy(true); setErr('');
    try {
      await appointmentApi.create({
        patientId: patient.id, clinicianId: Number(clinicianId),
        scheduledAt: scheduledAt.replace('T', ' ') + ':00', reason: reason || null,
      });
      onSaved();
    } catch (e) { const m = apiError(e); setErr(m); onError?.(m); }
    finally { setBusy(false); }
  };

  return (
    <Modal
      title="Yangi qabulga yozish" onClose={onClose}
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Bekor qilish</button>
        <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saqlanmoqda…' : 'Qabul yaratish'}</button>
      </>}
    >
      {err && <div className="login-error">{err}</div>}

      <div className="field">
        <label>Bemor *</label>
        {patient ? (
          <div className="row between" style={{ border: '1px solid var(--border)', borderRadius: 9, padding: '8px 12px' }}>
            <div className="row"><Avatar name={patient.fullName} size={32} /><div><div style={{ fontWeight: 600 }}>{patient.fullName}</div><div className="muted" style={{ fontSize: 12, fontFamily: 'monospace' }}>{patient.mrn}</div></div></div>
            <button className="btn btn-ghost" style={{ padding: '4px 10px' }} onClick={() => { setPatient(null); setQ(''); }}>O‘zgartirish</button>
          </div>
        ) : (
          <>
            <input className="input" placeholder="🔍 Ism, MRN yoki telefon bo‘yicha qidiring…" value={q} onChange={(e) => setQ(e.target.value)} />
            {results.length > 0 && (
              <div style={{ border: '1px solid var(--border)', borderRadius: 9, marginTop: 6, overflow: 'hidden' }}>
                {results.map((p) => (
                  <div key={p.id} className="row" style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9' }} onClick={() => { setPatient(p); setResults([]); }}>
                    <Avatar name={p.fullName} size={28} />
                    <span style={{ fontWeight: 600 }}>{p.fullName}</span>
                    <span className="muted" style={{ fontSize: 12 }}>· {p.age} yosh · {p.phone || p.mrn}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div className="form-grid">
        <div className="field">
          <label>Shifokor *</label>
          <select className="select" value={clinicianId} onChange={(e) => setClinicianId(e.target.value)}>
            <option value="">Tanlang…</option>
            {clinicians.map((c) => <option key={c.id} value={c.id}>{c.fullName} — {c.specialty}</option>)}
          </select>
        </div>
        <div className="field"><label>Sana va vaqt *</label><input className="input" type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} /></div>
      </div>
      <div className="field"><label>Sabab / shikoyat</label><input className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="masalan: Qon bosimi shikoyati" /></div>
    </Modal>
  );
}
