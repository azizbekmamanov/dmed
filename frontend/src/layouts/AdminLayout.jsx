import { NavLink, Outlet, useLocation } from 'react-router-dom';
import UserMenu from '../components/UserMenu.jsx';

const NAV = [
  { to: '/admin', end: true, icon: '📊', label: 'Boshqaruv paneli' },
  { to: '/admin/users', icon: '👥', label: 'Foydalanuvchilar' },
  { to: '/admin/patients', icon: '🏥', label: 'Bemorlar' },
  { to: '/admin/audit', icon: '🧾', label: 'Audit jurnali' },
];
const TITLES = {
  '/admin': 'Tizim boshqaruvi',
  '/admin/users': 'Foydalanuvchilar boshqaruvi',
  '/admin/patients': 'Bemorlar reestri',
  '/admin/audit': 'Audit jurnali va monitoring',
};

export default function AdminLayout() {
  const { pathname } = useLocation();
  return (
    <div className="theme-admin">
      <div className="admin-shell">
        <aside className="admin-side">
          <div className="brand"><span className="mark">⚕</span> DMED</div>
          <div className="nav-label">Asosiy</div>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}>
              <span>{n.icon}</span> {n.label}
            </NavLink>
          ))}
          <div className="side-foot">
            <div className="admin-nav-item" style={{ pointerEvents: 'none', opacity: .8 }}>
              <span>🟢</span> Tizim holati: Onlayn
            </div>
          </div>
        </aside>

        <div className="admin-main">
          <header className="admin-topbar">
            <div>
              <div className="page-title">{TITLES[pathname] || 'Administrator'}</div>
              <div className="page-sub">Administrator boshqaruv konsoli</div>
            </div>
            <UserMenu />
          </header>
          <main className="admin-content"><Outlet /></main>
        </div>
      </div>
    </div>
  );
}
