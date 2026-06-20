import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Avatar, ROLE_LABEL } from './ui.jsx';

export default function UserMenu({ light = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="user-menu">
      <div className="user-meta">
        <div className="n" style={light ? { color: '#fff' } : undefined}>{user?.fullName}</div>
        <div className="r" style={light ? { color: 'rgba(255,255,255,.75)' } : undefined}>
          {user?.specialty || ROLE_LABEL[user?.role]}
        </div>
      </div>
      <Avatar name={user?.fullName || '?'} />
      <button
        className="btn btn-ghost"
        onClick={onLogout}
        style={light ? { color: '#fff', borderColor: 'rgba(255,255,255,.4)' } : undefined}
        title="Chiqish"
      >
        Chiqish
      </button>
    </div>
  );
}
