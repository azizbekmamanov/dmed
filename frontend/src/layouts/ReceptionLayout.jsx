import { NavLink, Outlet, useLocation } from 'react-router-dom';
import UserMenu from '../components/UserMenu.jsx';

const RAIL = [
  { to: '/reception', end: true, icon: '🖥️', label: 'Panel' },
  { to: '/reception/register', icon: '➕', label: 'Ro‘yxat' },
  { to: '/reception/queue', icon: '🔔', label: 'Navbat' },
  { to: '/reception/appointments', icon: '📅', label: 'Qabullar' },
];
const TITLES = {
  '/reception': 'Qabulxona paneli',
  '/reception/register': 'Yangi bemorni ro‘yxatdan o‘tkazish',
  '/reception/queue': 'Jonli navbat tablosi',
  '/reception/appointments': 'Qabullarni boshqarish',
};

export default function ReceptionLayout() {
  const { pathname } = useLocation();
  return (
    <div className="theme-reception">
      <div className="rec-shell">
        <aside className="rec-rail">
          <div className="mark">⚕</div>
          {RAIL.map((r) => (
            <NavLink key={r.to} to={r.to} end={r.end} className={({ isActive }) => `rec-rail-item ${isActive ? 'active' : ''}`}>
              <span className="ico">{r.icon}</span>
              <span>{r.label}</span>
            </NavLink>
          ))}
        </aside>

        <div className="rec-main">
          <header className="rec-header">
            <div>
              <div className="page-title">{TITLES[pathname] || 'Qabulxona'}</div>
              <div className="page-sub">Tezkor registratsiya va navbat boshqaruvi</div>
            </div>
            <UserMenu />
          </header>
          <main className="rec-content"><Outlet /></main>
        </div>
      </div>
    </div>
  );
}
