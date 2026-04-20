/**
 * useSheetData.js
 * Custom hook for fetching Google Sheets data with auto-refresh,
 * in-memory caching, and error handling.
 */

import { useState, useEffect, useCallback, useRef } from 'react';

// Simple module-level cache so stale data is shown instantly on remount
const cache = new Map();

/**
 * @param {string}   cacheKey       — unique key for this data set
 * @param {Function} fetchFn        — async function returning the data
 * @param {number}   refreshMs      — auto-refresh interval in ms (default: 5 min)
 */
export function useSheetData(cacheKey, fetchFn, refreshMs = 5 * 60 * 1000) {
  const [data,    setData]    = useState(() => cache.get(cacheKey) ?? null);
  const [loading, setLoading] = useState(!cache.has(cacheKey));
  const [error,   setError]   = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const fetchRef = useRef(fetchFn);
  fetchRef.current = fetchFn;

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const result = await fetchRef.current();
      cache.set(cacheKey, result);
      setData(result);
      setLastUpdated(new Date());
    } catch (err) {
      console.error(`[useSheetData] Error fetching "${cacheKey}":`, err);
      setError(err.message ?? 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [cacheKey]);

  // Initial fetch
  useEffect(() => {
    load(cache.has(cacheKey)); // silent if we have cached data
  }, [load, cacheKey]);

  // Auto-refresh
  useEffect(() => {
    if (!refreshMs) return;
    const id = setInterval(() => load(true), refreshMs);
    return () => clearInterval(id);
  }, [load, refreshMs]);

  return { data, loading, error, refetch: () => load(false), lastUpdated };
}
