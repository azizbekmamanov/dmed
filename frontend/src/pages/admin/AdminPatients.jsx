import { useState } from 'react';
import { patientApi } from '../../api/endpoints.js';
import { useApi, apiError } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { useToast } from '../../components/Toast.jsx';
import { Avatar, Badge, EmptyState, fmtDate } from '../../components/ui.jsx';

export default function AdminPatients() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useApi(() => patientApi.list({ q: q || undefined, page, limit: 15 }), [q, page]);

  const remove = async (p) => {
    if (!confirm(`${p.fullName} bemorni o‘chirishni tasdiqlaysizmi? Bu amalni qaytarib bo‘lmaydi.`)) return;
    try { await patientApi.remove(p.id); toast.success('Bemor o‘chirildi'); refetch({ silent: true }); }
    catch (e) { toast.error(apiError(e)); }
  };

  return (
    <div className="grid">
      <div className="card card-pad">
        <div className="between flex-wrap">
          <div><div className="card-title">Bemorlar reestri</div><div className="card-sub">Tizimdagi barcha bemorlar (administrator ko‘rinishi)</div></div>
          <input className="input" style={{ width: 280 }} placeholder="🔍 Ism, MRN yoki telefon…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="card">
        {loading ? <Spinner /> : error ? <div className="card-pad" style={{ color: '#dc2626' }}>{error}</div>
          : data.data.length === 0 ? <EmptyState icon="🏥" title="Bemor topilmadi" />
          : (
          <>
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Bemor</th><th>MRN</th><th>Yosh / Jins</th><th>Telefon</th><th>Qon guruhi</th><th>Holat</th><th>Ro‘yxatdan</th><th></th></tr></thead>
                <tbody>
                  {data.data.map((p) => (
                    <tr key={p.id}>
                      <td><div className="row"><Avatar name={p.fullName} size={34} /><span style={{ fontWeight: 600 }}>{p.fullName}</span></div></td>
                      <td className="muted" style={{ fontFamily: 'monospace', fontSize: 12.5 }}>{p.mrn}</td>
                      <td>{p.age} yosh · {p.gender === 'male' ? 'Erkak' : p.gender === 'female' ? 'Ayol' : 'Boshqa'}</td>
                      <td className="muted">{p.phone || '—'}</td>
                      <td><span className="badge badge-red">{p.blood_type || '—'}</span></td>
                      <td><Badge value={p.status} /></td>
                      <td className="muted">{fmtDate(p.created_at)}</td>
                      <td><button className="btn btn-danger" style={{ padding: '6px 12px' }} onClick={() => remove(p)}>O‘chirish</button></td>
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
