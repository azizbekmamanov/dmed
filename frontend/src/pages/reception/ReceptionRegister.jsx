import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientApi } from '../../api/endpoints.js';
import { apiError } from '../../hooks/useApi.js';
import { useToast } from '../../components/Toast.jsx';

const EMPTY = {
  firstName: '', lastName: '', dob: '', gender: 'male', phone: '',
  address: '', bloodType: '', allergies: '', emergencyContact: '',
  createAccount: false, username: '', password: '',
};
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function ReceptionRegister() {
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const [err, setErr] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const payload = {
        firstName: form.firstName, lastName: form.lastName, dob: form.dob, gender: form.gender,
        phone: form.phone || null, address: form.address || null,
        bloodType: form.bloodType || null, allergies: form.allergies || null,
        emergencyContact: form.emergencyContact || null,
      };
      if (form.createAccount) {
        payload.createAccount = true;
        payload.username = form.username.trim();
        payload.password = form.password;
      }
      const { data } = await patientApi.create(payload);
      setCreated({ ...data.patient, account: data.accountCreated ? { username: form.username.trim() } : null });
      setForm(EMPTY);
      toast.success(`Bemor ro‘yxatga olindi: ${data.patient.mrn}`);
    } catch (e2) { setErr(apiError(e2)); }
    finally { setBusy(false); }
  };

  return (
    <div className="grid" style={{ gap: 22, maxWidth: 920 }}>
      {created && (
        <div className="card card-pad" style={{ borderLeft: '4px solid #059669', background: '#f0fdf4' }}>
          <div className="between flex-wrap" style={{ gap: 12 }}>
            <div>
              <div style={{ fontWeight: 700, color: '#047857' }}>✅ Muvaffaqiyatli ro‘yxatga olindi!</div>
              <div className="muted">{created.fullName} · <span style={{ fontFamily: 'monospace' }}>{created.mrn}</span></div>
              {created.account && <div className="muted" style={{ marginTop: 4 }}>🔑 Portal login: <b style={{ fontFamily: 'monospace' }}>{created.account.username}</b> — parolni bemorga bering</div>}
            </div>
            <div className="row">
              <button className="btn btn-ghost" onClick={() => setCreated(null)}>Yana qo‘shish</button>
              <button className="btn btn-primary" onClick={() => navigate('/reception/appointments')}>Qabulga yozish →</button>
            </div>
          </div>
        </div>
      )}

      <form className="card card-pad" onSubmit={submit}>
        <div className="card-head"><div><div className="card-title">🆕 Yangi bemor ma'lumotlari</div><div className="card-sub">Majburiy maydonlar bilan tez ro‘yxatga olish</div></div></div>
        {err && <div className="login-error">{err}</div>}

        <div className="form-grid">
          <F label="Ism *"><input className="input" value={form.firstName} onChange={set('firstName')} required /></F>
          <F label="Familiya *"><input className="input" value={form.lastName} onChange={set('lastName')} required /></F>
          <F label="Tug‘ilgan sana *"><input className="input" type="date" value={form.dob} onChange={set('dob')} required /></F>
          <F label="Jinsi *">
            <select className="select" value={form.gender} onChange={set('gender')}>
              <option value="male">Erkak</option><option value="female">Ayol</option><option value="other">Boshqa</option>
            </select>
          </F>
          <F label="Telefon"><input className="input" value={form.phone} placeholder="+998 ..." onChange={set('phone')} /></F>
          <F label="Qon guruhi">
            <select className="select" value={form.bloodType} onChange={set('bloodType')}>
              <option value="">Nomaʼlum</option>
              {BLOOD.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </F>
        </div>
        <F label="Manzil"><input className="input" value={form.address} placeholder="Toshkent, ..." onChange={set('address')} /></F>
        <div className="form-grid">
          <F label="Allergiyalar"><input className="input" value={form.allergies} placeholder="masalan: Penitsillin" onChange={set('allergies')} /></F>
          <F label="Favqulodda aloqa"><input className="input" value={form.emergencyContact} placeholder="+998 ..." onChange={set('emergencyContact')} /></F>
        </div>

        <div className="acct-box">
          <label className="row" style={{ gap: 10, fontWeight: 600, cursor: 'pointer' }}>
            <input type="checkbox" checked={form.createAccount} onChange={(e) => setForm({ ...form, createAccount: e.target.checked })} />
            🔑 Bemorga portal hisobi yaratish (o‘z tashxis va qabullarini ko‘ra oladi)
          </label>
          {form.createAccount && (
            <div className="form-grid" style={{ marginTop: 14 }}>
              <F label="Login *"><input className="input" value={form.username} placeholder="masalan: jasur.abdullayev" onChange={set('username')} /></F>
              <F label="Parol * (kamida 8 belgi, harf+raqam)"><input className="input" type="text" value={form.password} placeholder="Bemorga beriladi" onChange={set('password')} /></F>
            </div>
          )}
        </div>

        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
          <button type="button" className="btn btn-ghost" onClick={() => setForm(EMPTY)}>Tozalash</button>
          <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Saqlanmoqda…' : '✓ Ro‘yxatga olish'}</button>
        </div>
      </form>
    </div>
  );
}

const F = ({ label, children }) => <div className="field"><label>{label}</label>{children}</div>;
