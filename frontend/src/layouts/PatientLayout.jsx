import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import UserMenu from '../components/UserMenu.jsx';

const NAV = [
  { to: '/portal', end: true, icon: '🏠', label: 'Bosh sahifa' },
  { to: '/portal/records', icon: '📑', label: 'Tibbiy yozuvlarim' },
  { to: '/portal/appointments', icon: '📅', label: 'Qabullarim' },
  { to: '/portal/profile', icon: '👤', label: 'Profilim' },
];

export default function PatientLayout() {
  const { user } = useAuth();
  return (
    <div className="theme-patient">
      <div className="pat-shell">
        <header className="pat-topbar">
          <div className="pat-topbar-inner">
            <div className="pat-bar">
              <div className="pat-brand">
                <span className="mark">⚕</span>
                <span>DMED <span className="pat-brand-sub">Bemor portali</span></span>
              </div>
              <UserMenu light />
            </div>
            <nav className="pat-nav">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `pat-pill ${isActive ? 'active' : ''}`}>
                  <span>{n.icon}</span> {n.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </header>
        <main className="pat-content page-in">
          <Outlet context={{ user }} />
        </main>
      </div>
    </div>
  );
}
