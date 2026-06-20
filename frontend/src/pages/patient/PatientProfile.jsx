import { portalApi } from '../../api/endpoints.js';
import { useApi } from '../../hooks/useApi.js';
import Spinner from '../../components/Spinner.jsx';
import { Avatar } from '../../components/ui.jsx';

const GENDER = { male: 'Erkak', female: 'Ayol', other: 'Boshqa' };

export default function PatientProfile() {
  const { data, loading, error } = useApi(() => portalApi.profile());
  if (loading) return <Spinner label="Profil yuklanmoqda…" />;
  if (error) return <div className="card card-pad" style={{ color: '#dc2626' }}>{error}</div>;

  const p = data.patient;
  const rows = [
    ['🪪 Karta raqami (MRN)', p.mrn],
    ['🎂 Tug‘ilgan sana', `${p.dob} (${p.age} yosh)`],
    ['⚧ Jinsi', GENDER[p.gender] || p.gender],
    ['📞 Telefon', p.phone || '—'],
    ['🏠 Manzil', p.address || '—'],
    ['🩸 Qon guruhi', p.bloodType || '—'],
    ['⚠️ Allergiyalar', p.allergies || 'Yo‘q'],
    ['🆘 Favqulodda aloqa', p.emergencyContact || '—'],
  ];

  return (
    <div className="grid" style={{ gap: 20, maxWidth: 820 }}>
      <div className="page-title">Profilim</div>
      <div className="card card-pad">
        <div className="pat-profile-banner" />
        <div className="pat-profile-top">
          <Avatar name={p.fullName} size={84} />
          <div style={{ paddingBottom: 6 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-strong)' }}>{p.fullName}</div>
            <div className="muted" style={{ fontFamily: 'monospace' }}>{p.mrn}</div>
          </div>
        </div>

        <div className="pat-info-grid">
          {rows.map(([k, v]) => (
            <div key={k} className="pat-info-box">
              <div className="k">{k}</div>
              <div className="val">{v}</div>
            </div>
          ))}
        </div>

        <div className="muted" style={{ fontSize: 12.5, marginTop: 18, display: 'flex', gap: 8, alignItems: 'center' }}>
          🔒 Maʼlumotlaringizni o‘zgartirish uchun klinika qabulxonasiga murojaat qiling.
        </div>
      </div>
    </div>
  );
}
