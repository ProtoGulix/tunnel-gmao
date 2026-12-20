/**
 * Hook pour la liste des interventions
 *
 * Groupes, recherche, tri et pagination sont faits par l'API : le hook ne décide de rien.
 * Les pages se cumulent ; l'auto-refresh recharge ce qui est déjà affiché.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchInterventionsGroups } from '@/api/interventions';
import { useDebounce } from '@/hooks/useDebounce';
import { extractApiErrorMessage } from '@/lib/api/errorMessage';

const PAGE_SIZE = 50;
const MAX_LIMIT = 1000; // plafond de l'API
const REFRESH_MS = 30000;
// Échéance, priorité, ancienneté : l'ordre de travail de la liste
const SORT = 'next_due_date,-priority,reported_date';

// Fenêtre demandée : la page suivante, ou (recharge silencieuse) au moins ce qui est déjà
// affiché pour que la liste ne saute pas.
function pageWindow(loaded, append, silent) {
  if (append) return { skip: loaded, limit: PAGE_SIZE };
  const limit = silent ? Math.max(PAGE_SIZE, loaded) : PAGE_SIZE;
  return { skip: 0, limit: Math.min(limit, MAX_LIMIT) };
}

/**
 * @param {Object} options
 * @param {string} [options.search] - Code intervention ou équipement, titre, nom d'équipement
 * @param {string} [options.group]  - Code du groupe ('' = tous, empilés)
 * @returns {Object} { items, groupFacets, total, loading, loadingMore, error, hasMore, loadMore, refetch }
 */
export function useInterventionsList({ search = '', group = '' } = {}) {
  const [items, setItems] = useState([]);
  const [groupFacets, setGroupFacets] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const debouncedSearch = useDebounce(search.trim(), 400);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const requestRef = useRef(0); // ignore une réponse dépassée par un filtre plus récent
  const filtersRef = useRef({});
  filtersRef.current = { search: debouncedSearch, group };

  // eslint-disable-next-line complexity
  const load = useCallback(async ({ append = false, silent = false } = {}) => {
    const requestId = ++requestRef.current;
    const { skip, limit } = pageWindow(itemsRef.current.length, append, silent);
    if (append) setLoadingMore(true);
    else if (!silent) setLoading(true);
    try {
      const { search: q, group: g } = filtersRef.current;
      const page = await fetchInterventionsGroups({ skip, limit, search: q, group: g, sort: SORT });
      if (requestId !== requestRef.current) return;
      setItems((prev) => (append ? [...prev, ...page.items] : page.items));
      setTotal(page.pagination?.total ?? page.items.length);
      setGroupFacets(page.groupFacets);
      setError(null);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      console.error('Erreur fetch interventions:', err);
      setError(extractApiErrorMessage(err, 'Erreur lors du chargement des interventions'));
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, []);

  // Premier chargement, puis à chaque changement de recherche ou de groupe
  useEffect(() => {
    load();
  }, [debouncedSearch, group, load]);

  // Auto-refresh silencieux
  useEffect(() => {
    const interval = setInterval(() => load({ silent: true }), REFRESH_MS);
    return () => clearInterval(interval);
  }, [load]);

  return {
    items,
    groupFacets,
    total,
    loading,
    loadingMore,
    error,
    hasMore: items.length < total,
    loadMore: () => load({ append: true }),
    refetch: () => load({ silent: true }),
  };
}
