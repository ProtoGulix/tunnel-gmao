import { useCallback, useState } from 'react';
import {
  fetchPreventivePlans,
  createPreventivePlan,
  updatePreventivePlan,
  deletePreventivePlan,
  reactivatePreventivePlan,
  patchPreventivePlanSteps,
} from '@/api/preventivePlans';
import { useFetchList } from '@/hooks/shared/useFetchList';

/**
 * @param {Object} [options]
 * @param {boolean} [options.active_only]
 * @param {number} [options.page] - page courante (1-based) ; avec `pageSize`, la liste est paginée par l'API
 * @param {number} [options.pageSize] - sans valeur : jusqu'à 1000 plans (vue tableau)
 * @param {string} [options.search] - code ou libellé
 */
export function usePreventivePlans({ active_only = true, page = 1, pageSize = 1000, search = '' } = {}) {
  const [total, setTotal] = useState(0);
  const fetchFn = useCallback(async () => {
    const { items, pagination } = await fetchPreventivePlans({
      active_only, skip: (page - 1) * pageSize, limit: pageSize, search,
    });
    setTotal(pagination?.total ?? items.length);
    return items;
  }, [active_only, page, pageSize, search]);
  const { items: plans, setItems: setPlans, loading, error, refresh } = useFetchList(
    fetchFn,
    'Erreur lors du chargement des plans préventifs',
    [active_only, page, pageSize, search]
  );

  const createPlan = useCallback(async (payload) => {
    const created = await createPreventivePlan(payload);
    await refresh();
    return created;
  }, [refresh]);

  const updatePlan = useCallback(async (id, payload) => {
    const updated = await updatePreventivePlan(id, payload);
    setPlans((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  }, [setPlans]);

  const deactivatePlan = useCallback(async (id) => {
    await deletePreventivePlan(id);
    await refresh();
  }, [refresh]);

  const reactivatePlan = useCallback(async (id) => {
    const updated = await reactivatePreventivePlan(id);
    await refresh();
    return updated;
  }, [refresh]);

  const saveSteps = useCallback(async (id, steps) => {
    const updated = await patchPreventivePlanSteps(id, steps);
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, steps: updated } : p)));
    return updated;
  }, [setPlans]);

  return { plans, total, loading, error, refresh, createPlan, updatePlan, deactivatePlan, reactivatePlan, saveSteps };
}
