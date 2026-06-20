import { useState } from 'react';
import { auditApi } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { Badge, EmptyState, fmtDateTime } from '../../components/ui.jsx';

export default function AdminAudit() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const { data, loading, error } = useApi(() => auditApi.list({ page, limit: 20, status: status || undefined }), [page, status]);

  return (
    <div className="grid">
      <div className="card card-pad">
        <div className="between flex-wrap">
          <div>
            <div className="card-title">Audit jurnali</div>
            <div className="card-sub">Tizimdagi barcha muhim amallar qaydnomasi (o‘zgartirib bo‘lmaydi)</div>
          </div>
          <select className="select" style={{ width: 180 }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">Barcha holatlar</option>
            <option value="success">Muvaffaqiyatli</option>
            <option value="failure">Xato</option>
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? <Spinner /> : error ? <div className="card-pad" style={{ color: '#dc2626' }}>{error}</div>
          : data.data.length === 0 ? <EmptyState icon="🧾" title="Yozuvlar yo‘q" />
          : (
          <>
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>ID</th><th>Foydalanuvchi</th><th>Rol</th><th>Amal</th><th>Obyekt</th><th>IP</th><th>Holat</th><th>Vaqt</th></tr></thead>
                <tbody>
                  {data.data.map((a) => (
                    <tr key={a.id}>
                      <td className="muted">#{a.id}</td>
                      <td style={{ fontWeight: 600 }}>{a.actor_name || '—'}</td>
                      <td className="muted">{a.actor_role || '—'}</td>
                      <td><span className="badge badge-gray">{a.action}</span></td>
                      <td className="muted">{a.entity || '—'}{a.entity_id ? ` #${a.entity_id}` : ''}</td>
                      <td className="muted" style={{ fontSize: 12.5 }}>{a.ip || '—'}</td>
                      <td><Badge value={a.status} /></td>
                      <td className="muted">{fmtDateTime(a.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="between card-pad">
              <span className="muted">Jami: {data.pagination.total} · {data.pagination.page}/{data.pagination.pages} sahifa</span>
              <div className="row">
                <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Oldingi</button>
                <button className="btn btn-ghost" disabled={page >= data.pagination.pages} onClick={() => setPage((p) => p + 1)}>Keyingi →</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
