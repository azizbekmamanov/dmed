import { NavLink, Outlet } from 'react-router-dom';
import UserMenu from '../components/UserMenu.jsx';

const TABS = [
  { to: '/clinician', end: true, icon: '🩺', label: 'Ish stoli' },
  { to: '/clinician/patients', icon: '👤', label: 'Bemorlar' },
  { to: '/clinician/diagnoses', icon: '📋', label: 'Tashxislar' },
];

export default function ClinicianLayout() {
  return (
    <div className="theme-clinician">
      <div className="clin-shell">
        <header className="clin-appbar">
          <div className="brand"><span className="mark">⚕</span> DMED Clinic</div>
          <nav className="clin-tabs">
            {TABS.map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `clin-tab ${isActive ? 'active' : ''}`}>
                <span>{t.icon}</span> {t.label}
              </NavLink>
            ))}
          </nav>
          <div className="spacer" />
          <UserMenu light />
        </header>
        <main className="clin-content"><Outlet /></main>
      </div>
    </div>
  );
}
