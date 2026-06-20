import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { patientApi, diagnosisApi } from '../../api/endpoints.js';
import { useApi, apiError } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import Modal from '../../components/Modal.jsx';
import { useToast } from '../../components/Toast.jsx';
import { Avatar, Badge, EmptyState, fmtDate, fmtDateTime } from '../../components/ui.jsx';

const EMPTY = { code: '', title: '', description: '', severity: 'moderate', status: 'active' };

export default function PatientDetail() {
  const { id } = useParams();
  const toast = useToast();
  const { data, loading, error, refetch } = useApi(() => patientApi.timeline(id), [id]);
  const [modal, setModal] = useState(null); // {mode, diagnosis}
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [formErr, setFormErr] = useState('');

  if (loading) return <Spinner label="Bemor maʼlumotlari yuklanmoqda…" />;
  if (error) return <div className="card card-pad" style={{ color: '#dc2626' }}>{error}</div>;

  const { patient, diagnoses, timeline } = data;

  const openCreate = () => { setForm(EMPTY); setFormErr(''); setModal({ mode: 'create' }); };
  const openEdit = (d) => { setForm({ code: d.code || '', title: d.title, description: d.description || '', severity: d.severity, status: d.status }); setFormErr(''); setModal({ mode: 'edit', diagnosis: d }); };

  const save = async () => {
    setBusy(true); setFormErr('');
    try {
      if (modal.mode === 'create') {
        await diagnosisApi.create({ ...form, patientId: Number(id) });
        toast.success('Tashxis qo‘shildi');
      } else {
        await diagnosisApi.update(modal.diagnosis.id, form);
        toast.success('Tashxis yangilandi');
      }
      setModal(null); refetch({ silent: true });
    } catch (e) { setFormErr(apiError(e)); }
    finally { setBusy(false); }
  };

  return (
    <div className="grid" style={{ gap: 22 }}>
      <Link to="/clinician/patients" className="muted" style={{ fontSize: 14 }}>← Bemorlar ro‘yxatiga qaytish</Link>

      {/* Patient header card */}
      <div className="card card-pad">
        <div className="between flex-wrap" style={{ gap: 16 }}>
          <div className="row" style={{ gap: 16 }}>
            <Avatar name={patient.fullName} size={64} />
            <div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>{patient.fullName}</div>
              <div className="muted">{patient.age} yosh · {patient.gender === 'male' ? 'Erkak' : patient.gender === 'female' ? 'Ayol' : 'Boshqa'} · {patient.phone || 'telefon yo‘q'}</div>
              <div style={{ fontFamily: 'monospace', fontSize: 12.5, color: '#0d9488', marginTop: 4 }}>{patient.mrn}</div>
            </div>
          </div>
          <button className="btn btn-primary btn-lg" onClick={openCreate}>+ Tashxis qo‘yish</button>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginTop: 18 }}>
          <Info label="Qon guruhi" value={patient.blood_type || '—'} />
          <Info label="Allergiyalar" value={patient.allergies || 'Yo‘q'} danger={!!patient.allergies} />
          <Info label="Manzil" value={patient.address || '—'} />
          <Info label="Favqulodda aloqa" value={patient.emergency_contact || '—'} />
        </div>
      </div>

      <div className="clin-split">
        {/* Diagnoses list */}
        <div className="card card-pad">
          <div className="card-head"><div className="card-title">📋 Tashxislar ({diagnoses.length})</div></div>
          {diagnoses.length === 0 ? <EmptyState icon="📋" title="Tashxis yo‘q" sub="Birinchi tashxisni qo‘shing" />
            : diagnoses.map((d) => (
              <div key={d.id} className="schedule-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                <div className="between">
                  <div style={{ fontWeight: 700 }}>{d.title}</div>
                  <Badge kind="severity" value={d.severity} />
                </div>
                {d.code && <div className="muted" style={{ fontSize: 12.5, fontFamily: 'monospace' }}>{d.code}</div>}
                {d.description && <div style={{ fontSize: 13.5 }}>{d.description}</div>}
                <div className="between" style={{ marginTop: 4 }}>
                  <span className="muted" style={{ fontSize: 12 }}>{d.clinician_name || '—'} · {fmtDate(d.created_at)}</span>
                  <div className="row">
                    <Badge value={d.status} />
                    <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 12.5 }} onClick={() => openEdit(d)}>Tahrir</button>
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* Medical timeline */}
        <div className="card card-pad">
          <div className="card-head"><div className="card-title">🕒 Tibbiy tarix (Timeline)</div></div>
          {timeline.length === 0 ? <EmptyState icon="🕒" title="Tarix bo‘sh" /> :
            <div style={{ position: 'relative', paddingLeft: 6 }}>
              {timeline.map((t, i) => (
                <div key={i} className="feed-item" style={{ alignItems: 'flex-start' }}>
                  <span className="feed-dot" style={{ background: t.type === 'diagnosis' ? '#0d9488' : '#2563eb' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>
                      {t.type === 'diagnosis' ? `🩺 ${t.data.title}` : `📅 ${t.data.reason || 'Qabul'}`}
                    </div>
                    <div className="muted" style={{ fontSize: 12.5 }}>
                      {t.data.clinician_name || ''} · {fmtDateTime(t.at)}
                    </div>
                  </div>
                  {t.type === 'appointment' && <Badge value={t.data.status} />}
                  {t.type === 'diagnosis' && <Badge kind="severity" value={t.data.severity} />}
                </div>
              ))}
            </div>}
        </div>
      </div>

      {modal && (
        <Modal
          title={modal.mode === 'create' ? 'Yangi tashxis qo‘yish' : 'Tashxisni tahrirlash'}
          onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setModal(null)}>Bekor qilish</button>
            <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saqlanmoqda…' : 'Saqlash'}</button>
          </>}
        >
          {formErr && <div className="login-error">{formErr}</div>}
          <div className="form-grid">
            <div className="field"><label>ICD-10 kodi</label><input className="input" value={form.code} placeholder="masalan: I10" onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
            <div className="field"><label>Og‘irlik darajasi</label>
              <select className="select" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                <option value="mild">Yengil</option><option value="moderate">O‘rtacha</option>
                <option value="severe">Og‘ir</option><option value="critical">Kritik</option>
              </select>
            </div>
          </div>
          <div className="field"><label>Tashxis nomi</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="field"><label>Tavsif / izoh</label><textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="field"><label>Holat</label>
            <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Faol</option><option value="resolved">Tuzalgan</option><option value="chronic">Surunkali</option>
            </select>
          </div>
        </Modal>
      )}
    </div>
  );
}

const Info = ({ label, value, danger }) => (
  <div style={{ background: '#f8fafc', borderRadius: 12, padding: '12px 14px' }}>
    <div className="muted" style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '.04em' }}>{label}</div>
    <div style={{ fontWeight: 600, fontSize: 14, marginTop: 3, color: danger ? '#dc2626' : '#0f172a' }}>{value}</div>
  </div>
);
