/**
 * Hook for purchase requests list management
 *
 * @module hooks/purchase/usePurchaseRequests
 */

import { useCallback, useEffect, useState } from 'react';
import {
  fetchPurchaseRequests,
  fetchPurchaseRequestStats,
  createPurchaseRequest,
  updatePurchaseRequest,
  deletePurchaseRequest,
  dispatchPurchaseRequests,
} from '@/api/purchaseRequests';

/**
 * @param {Object} options
 * @param {string} [options.initialStatus]
 * @param {string} [options.initialUrgency]
 * @param {string} [options.initialSearch]
 */
const DEFAULT_PAGE_SIZE = 50;

export function usePurchaseRequests({ initialStatus = '', initialUrgency = '', initialSearch = '', excludeStatuses = '', sort = '' } = {}) {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [status, setStatusState] = useState(initialStatus);
  const [urgency, setUrgencyState] = useState(initialUrgency);
  const [search, setSearchState] = useState(initialSearch);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  // Un autre filtre ou tri repart de la première page
  const setStatus = useCallback((v) => { setStatusState(v); setPage(1); }, []);
  const setUrgency = useCallback((v) => { setUrgencyState(v); setPage(1); }, []);
  const setSearch = useCallback((v) => { setSearchState(v); setPage(1); }, []);
  const changePageSize = useCallback((size) => { setPageSizeState(size); setPage(1); }, []);
  useEffect(() => { setPage(1); }, [sort]);

  const [dispatching, setDispatching] = useState(false);
  const [dispatchResult, setDispatchResult] = useState(null);

  const buildParams = useCallback(() => {
    const params = { skip: (page - 1) * pageSize, limit: pageSize };
    if (sort) params.sort = sort;
    if (status) {
      params.status = status;
    } else if (excludeStatuses) {
      params.exclude_statuses = excludeStatuses;
    }
    if (urgency) params.urgency = urgency;
    if (search) params.search = search;
    return params;
  }, [status, urgency, search, excludeStatuses, sort, page, pageSize]);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { items: data, pagination } = await fetchPurchaseRequests(buildParams());
      setItems(data);
      setTotal(pagination?.total ?? data.length);
      // Dernière page vidée (suppressions) : on revient à la précédente
      if (data.length === 0 && page > 1) setPage(page - 1);
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await fetchPurchaseRequestStats();
      setStats(data);
    } catch {
      // non-blocking
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const createItem = useCallback(async (payload) => {
    const created = await createPurchaseRequest(payload);
    await loadItems();
    await loadStats();
    return created;
  }, [loadItems, loadStats]);

  const editItem = useCallback(async (id, updates) => {
    const updated = await updatePurchaseRequest(id, updates);
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
    await loadStats();
    return updated;
  }, [loadStats]);

  const removeItem = useCallback(async (id) => {
    await deletePurchaseRequest(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
    await loadStats();
  }, [loadStats]);

  // Un motif commun à tout le lot, envoyé demande par demande : chaque suppression reste
  // atomique et tracée ; on garde en liste celles qui n'ont pas pu être supprimées.
  const removeItems = useCallback(async (ids, reason) => {
    const deleted = new Set();
    try {
      for (const id of ids) {
        await deletePurchaseRequest(id, reason);
        deleted.add(id);
      }
    } finally {
      setItems((prev) => prev.filter((item) => !deleted.has(item.id)));
      await loadStats();
    }
  }, [loadStats]);

  const dispatch = useCallback(async (excludedIds = []) => {
    setDispatching(true);
    setDispatchResult(null);
    try {
      const result = await dispatchPurchaseRequests(excludedIds);
      const hasErrors = result.errors?.length > 0;
      const dispatched = result.dispatched_count ?? 0;
      setDispatchResult({
        type: dispatched > 0 ? (hasErrors ? 'warning' : 'success') : (hasErrors ? 'error' : 'warning'),
        message: dispatched > 0
          ? `${dispatched} demande${dispatched > 1 ? 's' : ''} dispatchée${dispatched > 1 ? 's' : ''}`
          : 'Aucune demande dispatchée',
        dispatched,
        createdOrders: result.created_orders ?? 0,
        errorCount: result.errors?.length ?? 0,
        errorDetails: result.errors ?? [],
      });
      await loadItems();
      await loadStats();
    } catch (err) {
      setDispatchResult({
        type: 'error',
        message: err?.message || 'Erreur lors du dispatch',
        dispatched: 0,
        createdOrders: 0,
        errorCount: 0,
        errorDetails: [],
      });
    } finally {
      setDispatching(false);
    }
  }, [loadItems, loadStats]);

  return {
    items,
    stats,
    loading,
    statsLoading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    urgency,
    setUrgency,
    page,
    setPage,
    pageSize,
    changePageSize,
    total,
    refresh: loadItems,
    createItem,
    editItem,
    removeItem,
    removeItems,
    dispatching,
    dispatchResult,
    setDispatchResult,
    dispatch,
  };
}
