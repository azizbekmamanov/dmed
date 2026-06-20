import axios from 'axios';

/**
 * Axios instance with:
 *  - in-memory access token (never persisted to localStorage → XSS-safe)
 *  - automatic CSRF header from the dmed_csrf cookie
 *  - transparent access-token refresh on 401 (single-flight)
 */
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

let accessToken = null;
export const setAccessToken = (t) => { accessToken = t; };
export const getAccessToken = () => accessToken;

const readCookie = (name) =>
  document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))?.split('=')[1];

// Ensure a CSRF token exists before any mutation.
export async function ensureCsrf() {
  if (!readCookie('dmed_csrf')) {
    await api.get('/csrf');
  }
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  const csrf = readCookie('dmed_csrf');
  if (csrf) config.headers['X-CSRF-Token'] = csrf;
  return config;
});

/**
 * Single-flight refresh: concurrent callers (e.g. React StrictMode double
 * effects, or several 401s at once) share ONE network call. Without this,
 * parallel /auth/refresh calls trip the server's token-reuse detection and
 * the whole session gets revoked.
 */
let refreshing = null;
export function refreshAccess() {
  if (!refreshing) {
    refreshing = api.post('/auth/refresh')
      .then((res) => { setAccessToken(res.data.accessToken); return res; })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    // Don't try to refresh the refresh/login calls themselves.
    const isAuthCall = original?.url?.includes('/auth/refresh') || original?.url?.includes('/auth/login');

    if (status === 401 && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        const { data } = await refreshAccess();
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (e) {
        setAccessToken(null);
        throw e;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
