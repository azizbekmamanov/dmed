import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientApi } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { Avatar, Badge, EmptyState, fmtDate } from '../../components/ui.jsx';

export default function ClinicianPatients() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error } = useApi(() => patientApi.list({ q: q || undefined, page, limit: 15 }), [q, page]);

  return (
    <div className="grid">
      <div className="card card-pad">
        <div className="between flex-wrap">
          <div><div className="card-title">Bemorlar</div><div className="card-sub">Bemorni tanlab, tibbiy tarixini va tashxislarini ko‘ring</div></div>
          <input className="input" style={{ width: 300 }} placeholder="🔍 Bemorni qidirish (ism, MRN, telefon)…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="card">
        {loading ? <Spinner /> : error ? <div className="card-pad" style={{ color: '#dc2626' }}>{error}</div>
          : data.data.length === 0 ? <EmptyState icon="🔍" title="Bemor topilmadi" />
          : (
          <>
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Bemor</th><th>MRN</th><th>Yosh / Jins</th><th>Faol tashxislar</th><th>Qon guruhi</th><th>Ro‘yxatdan</th></tr></thead>
                <tbody>
                  {data.data.map((p) => (
                    <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/clinician/patients/${p.id}`)}>
                      <td><div className="row"><Avatar name={p.fullName} size={34} /><span style={{ fontWeight: 600 }}>{p.fullName}</span></div></td>
                      <td className="muted" style={{ fontFamily: 'monospace', fontSize: 12.5 }}>{p.mrn}</td>
                      <td>{p.age} yosh · {p.gender === 'male' ? 'Erkak' : p.gender === 'female' ? 'Ayol' : 'Boshqa'}</td>
                      <td>{p.active_diagnoses > 0 ? <span className="badge badge-blue">{p.active_diagnoses} ta</span> : <span className="muted">—</span>}</td>
                      <td><span className="badge badge-red">{p.blood_type || '—'}</span></td>
                      <td className="muted">{fmtDate(p.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="between card-pad">
              <span className="muted">Jami: {data.pagination.total} bemor</span>
              <div className="row">
                <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Oldingi</button>
                <span className="muted">{data.pagination.page}/{data.pagination.pages}</span>
                <button className="btn btn-ghost" disabled={page >= data.pagination.pages} onClick={() => setPage((p) => p + 1)}>Keyingi →</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
