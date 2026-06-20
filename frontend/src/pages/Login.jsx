import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, HOME_ROUTE } from '../context/AuthContext.jsx';
import { apiError } from '../hooks/useApi.js';

const DEMO = [
  { role: 'admin', name: 'Administrator', username: 'admin', password: 'Admin@123' },
  { role: 'clinician', name: 'Klinitsist', username: 'dr.madina', password: 'Doctor@123' },
  { role: 'reception', name: 'Qabulxona', username: 'reception', password: 'Reception@123' },
  { role: 'patient', name: 'Bemor', username: 'bemor', password: 'Bemor@123' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [active, setActive] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const fillDemo = (d) => { setActive(d.role); setUsername(d.username); setPassword(d.password); setError(''); };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const user = await login(username.trim(), password);
      navigate(HOME_ROUTE[user.role] || '/', { replace: true });
    } catch (err) {
      setError(apiError(err, 'Login yoki parol noto‘g‘ri'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand">
        <div className="login-logo"><span className="mark">⚕</span> DMED</div>
        <div>
          <div className="login-headline">Klinika uchun zamonaviy tibbiy yozuvlar tizimi</div>
          <div className="login-points">
            <div>🔐 Rolga asoslangan xavfsiz kirish (RBAC)</div>
            <div>🩺 Bemorlar, tashxislar va navbatlarni boshqarish</div>
            <div>📊 Har bir rol uchun alohida boshqaruv paneli</div>
            <div>🧾 To‘liq audit jurnali va faollik monitoringi</div>
          </div>
        </div>
        <div style={{ color: '#64748b', fontSize: 13 }}>© 2026 DMED Medical Systems</div>
      </div>

      <div className="login-form-side">
        <form className="login-card" onSubmit={submit}>
          <h2>Tizimga kirish</h2>
          <p className="muted" style={{ marginTop: 6, marginBottom: 4 }}>Hisobingiz bilan kiring</p>

          <div className="login-roles">
            {DEMO.map((d) => (
              <div key={d.role} className={`login-role ${active === d.role ? 'active' : ''}`} onClick={() => fillDemo(d)}>
                <div className="r-name">{d.name}</div>
                <div className="muted">{d.username}</div>
              </div>
            ))}
          </div>

          {error && <div className="login-error">{error}</div>}

          <div className="field">
            <label>Foydalanuvchi nomi</label>
            <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" autoComplete="username" required />
          </div>
          <div className="field">
            <label>Parol</label>
            <div className="pw-wrap">
              <input className="input" type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" required />
              <button type="button" className="pw-toggle" onClick={() => setShowPw((s) => !s)} aria-label="Parolni ko'rsatish/yashirish">
                {showPw ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <button className="btn btn-primary btn-block btn-lg" disabled={busy} style={{ marginTop: 6 }}>
            {busy ? 'Tekshirilmoqda…' : 'Kirish'}
          </button>
          <p className="muted" style={{ fontSize: 12, marginTop: 14, textAlign: 'center' }}>
            Demo: yuqoridagi rollardan birini bosing — maʼlumotlar avtomatik to‘ladi.
          </p>
        </form>
      </div>
    </div>
  );
}
