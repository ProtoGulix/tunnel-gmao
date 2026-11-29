/**
 * @fileoverview Interventions bloquées chez l'acheteur ou la production (ADR 0047).
 * @module hooks/home/useBlocages
 */

import { useState, useEffect, useCallback } from 'react';
import { fetchBlocages } from '@/api/blocages';

export function useBlocages() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await fetchBlocages());
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, reload: load };
}
