import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, HOME_ROUTE } from '../context/AuthContext.jsx';
import Spinner from './Spinner.jsx';

/** Requires an authenticated session. */
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner full label="Sessiya tekshirilmoqda…" />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

/** Requires the session role to be one of the allowed roles. */
export function RoleRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner full label="Yuklanmoqda…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={HOME_ROUTE[user.role] || '/login'} replace />;
  return children;
}
