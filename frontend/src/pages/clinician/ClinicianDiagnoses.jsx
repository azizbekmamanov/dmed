import { useState } from 'react';
import { Link } from 'react-router-dom';
import { diagnosisApi } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { Avatar, Badge, EmptyState, fmtDate } from '../../components/ui.jsx';

export default function ClinicianDiagnoses() {
  const [mine, setMine] = useState(true);
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState('');
  const { data, loading, error } = useApi(
    () => diagnosisApi.list({ mine: mine ? 'true' : undefined, severity: severity || undefined, status: status || undefined }),
    [mine, severity, status]
  );

  return (
    <div className="grid">
      <div className="card card-pad">
        <div className="between flex-wrap" style={{ gap: 12 }}>
          <div><div className="card-title">Tashxislar</div><div className="card-sub">Filtrlash va tezkor ko‘rib chiqish</div></div>
          <div className="row flex-wrap" style={{ gap: 10 }}>
            <label className="row" style={{ gap: 6, fontSize: 13.5, fontWeight: 600 }}>
              <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> Faqat meniki
            </label>
            <select className="select" style={{ width: 150 }} value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="">Barcha darajalar</option>
              <option value="mild">Yengil</option><option value="moderate">O‘rtacha</option>
              <option value="severe">Og‘ir</option><option value="critical">Kritik</option>
            </select>
            <select className="select" style={{ width: 150 }} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Barcha holatlar</option>
              <option value="active">Faol</option><option value="resolved">Tuzalgan</option><option value="chronic">Surunkali</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? <Spinner /> : error ? <div className="card-pad" style={{ color: '#dc2626' }}>{error}</div>
          : data.data.length === 0 ? <EmptyState icon="📋" title="Tashxis topilmadi" />
          : (
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Tashxis</th><th>ICD-10</th><th>Bemor</th><th>Daraja</th><th>Holat</th><th>Sana</th></tr></thead>
              <tbody>
                {data.data.map((d) => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 600 }}>{d.title}</td>
                    <td className="muted" style={{ fontFamily: 'monospace', fontSize: 12.5 }}>{d.code || '—'}</td>
                    <td>
                      <Link to={`/clinician/patients/${d.patient_id}`} className="row" style={{ gap: 8 }}>
                        <Avatar name={`${d.first_name} ${d.last_name}`} size={30} />
                        <span>{d.first_name} {d.last_name}</span>
                      </Link>
                    </td>
                    <td><Badge kind="severity" value={d.severity} /></td>
                    <td><Badge value={d.status} /></td>
                    <td className="muted">{fmtDate(d.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
