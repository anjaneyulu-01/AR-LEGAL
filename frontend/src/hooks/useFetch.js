import { useState, useEffect, useCallback } from 'react';

/**
 * Lightweight data-fetching hook.
 * @param {Function} fn  async function returning the API envelope { data, meta }
 * @param {Array} deps   dependency list controlling re-fetch
 */
export default function useFetch(fn, deps = []) {
  const [data, setData] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fn();
      setData(res.data);
      setMeta(res.meta || null);
    } catch (err) {
      setError(err.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    load();
  }, [load]);

  return { data, meta, loading, error, refetch: load, setData };
}
