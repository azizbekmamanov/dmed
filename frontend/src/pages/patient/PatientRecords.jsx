import { portalApi } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { Badge, EmptyState, fmtDate, fmtDateTime } from '../../components/ui.jsx';

const SEV_COLOR = { mild: '#22c55e', moderate: '#eab308', severe: '#f97316', critical: '#ef4444' };

export default function PatientRecords() {
  const { data, loading, error } = useApi(() => portalApi.records());
  if (loading) return <Spinner label="Yozuvlar yuklanmoqda…" />;
  if (error) return <div className="card card-pad" style={{ color: '#dc2626' }}>{error}</div>;

  const { diagnoses, timeline } = data;

  return (
    <div className="grid" style={{ gap: 20 }}>
      <div>
        <div className="page-title">Tibbiy yozuvlarim</div>
        <div className="page-sub">Barcha tashxislar va tibbiy tarix — faqat sizga ko‘rinadi 🔒</div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.05fr .95fr', gap: 20, alignItems: 'start' }}>
        {/* Diagnoses */}
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: 14 }}>📋 Tashxislarim ({diagnoses.length})</div>
          {diagnoses.length === 0 ? <EmptyState icon="📋" title="Tashxis yo‘q" sub="Sizda qayd etilgan tashxis mavjud emas" />
            : diagnoses.map((d) => (
              <div key={d.id} className="pat-dx" style={{ alignItems: 'flex-start' }}>
                <span className="pat-dx-bar" style={{ background: SEV_COLOR[d.severity] }} />
                <div style={{ flex: 1 }}>
                  <div className="between" style={{ alignItems: 'flex-start' }}>
                    <div className="pat-dx-title">{d.title} {d.code && <span className="muted" style={{ fontWeight: 400, fontFamily: 'monospace', fontSize: 12.5 }}>· {d.code}</span>}</div>
                    <Badge kind="severity" value={d.severity} />
                  </div>
                  {d.description && <div style={{ fontSize: 13.5, marginTop: 5, color: 'var(--text)' }}>{d.description}</div>}
                  <div className="between" style={{ marginTop: 7 }}>
                    <span className="pat-dx-meta">👨‍⚕️ {d.clinician_name || '—'} · {fmtDate(d.created_at)}</span>
                    <Badge value={d.status} />
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* Timeline */}
        <div className="card card-pad">
          <div className="card-title" style={{ marginBottom: 16 }}>🕒 Tibbiy tarix</div>
          {timeline.length === 0 ? <EmptyState icon="🕒" title="Tarix bo‘sh" /> : (
            <div className="pat-timeline">
              {timeline.map((t, i) => {
                const isDx = t.type === 'diagnosis';
                const node = isDx ? (SEV_COLOR[t.data.severity] || '#7c3aed') : '#db2777';
                return (
                  <div key={i} className="pat-tl">
                    <span className="pat-tl-node" style={{ '--node': node }}>{isDx ? '🩺' : '📅'}</span>
                    <div className="pat-tl-card">
                      <div className="between">
                        <div style={{ fontWeight: 700, color: 'var(--text-strong)' }}>{isDx ? t.data.title : (t.data.reason || 'Qabul')}</div>
                        {isDx ? <Badge kind="severity" value={t.data.severity} /> : <Badge value={t.data.status} />}
                      </div>
                      <div className="pat-tl-when" style={{ marginTop: 4 }}>{t.data.clinician_name || ''} · {fmtDateTime(t.at)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
