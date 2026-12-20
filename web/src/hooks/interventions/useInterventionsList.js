/**
 * Hook pour la liste des interventions
 *
 * Groupes, recherche, tri et pagination sont faits par l'API : le hook ne décide de rien.
 * Une page à la fois (pagination en bas de colonne) ; l'auto-refresh recharge la page affichée.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchInterventionsGroups } from '@/api/interventions';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/api/errorMessage';

const DEFAULT_PAGE_SIZE = 50;
const REFRESH_MS = 30000;
// Échéance, priorité, ancienneté : l'ordre de travail de la liste
const SORT = 'next_due_date,-priority,reported_date';

/**
 * @param {Object} options
 * @param {string} [options.search] - Code intervention ou équipement, titre, nom d'équipement
 * @param {string} [options.group]  - Code du groupe ('' = tous, empilés)
 * @returns {Object} { items, groupFacets, total, page, pageSize, changePageSize, totalPages, setPage, loading, error, refetch }
 */
export function useInterventionsList({ search = '', group = '' } = {}) {
  const [items, setItems] = useState([]);
  const [groupFacets, setGroupFacets] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPageState] = useState(1);
  const [pageSize, setPageSizeState] = useState(DEFAULT_PAGE_SIZE);
  const [error, setError] = useState(null);

  const debouncedSearch = useDebounce(search.trim(), 400);
  const requestRef = useRef(0); // ignore une réponse dépassée par un filtre plus récent
  const filtersRef = useRef({});
  filtersRef.current = { search: debouncedSearch, group, page, pageSize };

  const load = useCallback(async ({ silent = false } = {}) => {
    const requestId = ++requestRef.current;
    if (!silent) setLoading(true);
    try {
      const { search: q, group: g, page: p, pageSize: size } = filtersRef.current;
      const result = await fetchInterventionsGroups({
        skip: (p - 1) * size, limit: size, search: q, group: g, sort: SORT,
      });
      if (requestId !== requestRef.current) return;
      setItems(result.items);
      setTotal(result.pagination?.total ?? result.items.length);
      setGroupFacets(result.groupFacets);
      setError(null);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      console.error('Erreur fetch interventions:', err);
      setError(extractApiErrorMessage(err, 'Erreur lors du chargement des interventions'));
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  }, []);

  // Une nouvelle recherche ou un autre groupe repart de la première page
  useEffect(() => {
    setPageState(1);
  }, [debouncedSearch, group]);

  // Premier chargement, puis à chaque changement de recherche, de groupe ou de page
  useEffect(() => {
    load();
  }, [debouncedSearch, group, page, pageSize, load]);

  // Auto-refresh silencieux
  useEffect(() => {
    const interval = setInterval(() => load({ silent: true }), REFRESH_MS);
    return () => clearInterval(interval);
  }, [load]);

  return {
    items,
    groupFacets,
    total,
    page,
    pageSize,
    changePageSize: (size) => { setPageSizeState(size); setPageState(1); },
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    setPage: setPageState,
    loading,
    error,
    refetch: () => load({ silent: true }),
  };
}
