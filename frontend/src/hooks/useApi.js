import { useState, useEffect, useCallback } from 'react';

/** Generic data-fetching hook with loading/error state and manual refetch. */
export function useApi(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const run = useCallback(async (opts = {}) => {
    // Silent refetch keeps the current view on screen (no spinner flash).
    if (!opts.silent) setLoading(true);
    setError(null);
    try {
      const res = await fn();
      setData(res.data);
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Maʼlumotlarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { run(); }, [run]);

  return { data, loading, error, refetch: run, setData };
}

export const apiError = (e, fallback = 'Xatolik yuz berdi') =>
  e.response?.data?.error?.message || e.response?.data?.error?.details?.[0]?.message || fallback;
