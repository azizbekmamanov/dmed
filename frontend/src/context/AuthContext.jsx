import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, { setAccessToken, ensureCsrf, refreshAccess } from '../api/client.js';
import { authApi } from '../api/endpoints.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export const HOME_ROUTE = { admin: '/admin', clinician: '/clinician', reception: '/reception', patient: '/portal' };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On boot: obtain CSRF token, then try a silent refresh to restore session.
  useEffect(() => {
    (async () => {
      try {
        await ensureCsrf();
        const { data } = await refreshAccess(); // single-flight (StrictMode-safe)
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (username, password) => {
    await ensureCsrf();
    const { data } = await authApi.login(username, password);
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    setAccessToken(null);
    setUser(null);
  }, []);

  const hasPermission = useCallback(
    (perm) => !!user?.permissions?.includes(perm),
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}
