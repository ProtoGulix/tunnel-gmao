/**
 * Hook for supplier orders list management
 *
 * @module hooks/purchase/useSupplierOrders
 */

import { useCallback, useEffect, useState } from 'react';
import {
  fetchSupplierOrders,
  fetchSupplierOrderDetail,
  fetchSupplierOrderStatuses,
  updateSupplierOrder,
  deleteSupplierOrder,
  fetchSupplierOrderLines,
  updateSupplierOrderLine,
} from '@/api/supplierOrders';
import { extractApiErrorMessage } from '@/lib/api/errorMessage';

/** Statuts terminaux — exclus de la vue "Actifs" par défaut. */
export const TERMINAL_SUPPLIER_ORDER_STATUSES = ['CLOSED', 'CANCELLED'];

/**
 * @param {Object} options
 * @param {string} [options.status] - Filter by order status
 * @param {string} [options.supplierId] - Filter by supplier
 * @param {boolean} [options.activeOnly] - Exclut côté client les statuts terminaux (CLOSED, CANCELLED) —
 *   utilisé quand aucun statut précis n'est sélectionné, pour la vue "Actifs" par défaut.
 */
const DEFAULT_PAGE_SIZE = 50;

export function useSupplierOrders({ status = '', supplierId = '', activeOnly = false } = {}) {
  const [items, setItems] = useState([]);
  const [facets, setFacets] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearchState] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(DEFAULT_PAGE_SIZE);

  const setSearch = useCallback((v) => { setSearchState(v); setPage(1); }, []);
  const changePageSize = useCallback((size) => { setPageSizeState(size); setPage(1); }, []);
  // Un autre filtre repart de la première page
  useEffect(() => { setPage(1); }, [status, supplierId, activeOnly]);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { skip: (page - 1) * pageSize, limit: pageSize };
      if (status) params.status = status;
      // « Actifs » : les statuts terminaux sont exclus par l'API, pour que total et pages soient justes
      if (activeOnly) params.exclude_statuses = TERMINAL_SUPPLIER_ORDER_STATUSES.join(',');
      if (supplierId) params.supplier_id = supplierId;
      if (search) params.search = search;
      const {
        items: data,
        facets: facetData,
        pagination: paginationData,
      } = await fetchSupplierOrders(params);
      setItems(data);
      setFacets(facetData);
      setPagination(paginationData);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Erreur lors du chargement des commandes fournisseurs'));
    } finally {
      setLoading(false);
    }
  }, [status, supplierId, search, activeOnly, page, pageSize]);

  // Debounce la recherche pour éviter un appel API à chaque frappe
  useEffect(() => {
    const id = setTimeout(loadItems, search ? 300 : 0);
    return () => clearTimeout(id);
  }, [loadItems, search]);

  const loadDetail = useCallback(async (id) => {
    return fetchSupplierOrderDetail(id);
  }, []);

  const loadLines = useCallback(async (orderId) => {
    return fetchSupplierOrderLines(orderId);
  }, []);

  const editOrder = useCallback(async (id, updates) => {
    const updated = await updateSupplierOrder(id, updates);
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
    return updated;
  }, []);

  const removeOrder = useCallback(async (id) => {
    await deleteSupplierOrder(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const editLine = useCallback(async (lineId, updates) => {
    return updateSupplierOrderLine(lineId, updates);
  }, []);

  return {
    items,
    facets,
    pagination,
    page,
    setPage,
    pageSize,
    changePageSize,
    loading,
    error,
    search,
    setSearch,
    refresh: loadItems,
    loadDetail,
    loadLines,
    editOrder,
    removeOrder,
    editLine,
  };
}

// Correspondance hex → token Radix (pour Button et DropdownMenu.Item qui ne supportent pas le hex)
const HEX_TO_RADIX = {
  '#3b82f6': 'blue',
  '#f97316': 'orange',
  '#6366f1': 'indigo',
  '#10b981': 'green',
  '#6b7280': 'gray',
  '#ef4444': 'red',
};

/**
 * Charge les statuts depuis GET /supplier-orders/statuses.
 * Retourne { map: { CODE: {...} }, list: [{code, label, color, radixColor, description, is_locked}] }
 */
export function useSupplierOrderStatuses() {
  const [statuses, setStatuses] = useState({ map: {}, list: [] });

  useEffect(() => {
    fetchSupplierOrderStatuses()
      .then((apiList) => {
        const map = {};
        const list = apiList.map((s) => {
          const enriched = { ...s, radixColor: HEX_TO_RADIX[s.color?.toLowerCase()] || 'gray' };
          map[s.code] = enriched;
          return enriched;
        });
        setStatuses({ map, list });
      })
      .catch(() => {});
  }, []);

  return statuses;
}

/**
 * Charge les facets (compteurs par statut) une seule fois pour le tab parent.
 * Utilise limit=1 car les facets sont toujours complets quel que soit le filtre.
 */
export function useSupplierOrderFacets() {
  const [facets, setFacets] = useState({});

  useEffect(() => {
    fetchSupplierOrders({ limit: 1 })
      .then(({ facets: data }) => {
        const map = {};
        data.forEach((f) => {
          map[f.status] = f.count;
        });
        setFacets(map);
      })
      .catch(() => {});
  }, []);

  return facets;
}
