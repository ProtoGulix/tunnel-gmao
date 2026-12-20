/**
 * @fileoverview API Plans préventifs
 * @module api/preventivePlans
 */

import { api } from '@/lib/api/client';

/** Plans (page) : { items, pagination }. Sans skip/limit : jusqu'à 1000 plans. */
export async function fetchPreventivePlans({ active_only = true, skip = 0, limit = 1000, search = '' } = {}) {
  const params = { active_only, skip, limit };
  if (search?.trim()) params.search = search.trim();
  const res = await api.get('/preventive-plans', { params });
  const { items = [], pagination = null } = res.data ?? {};
  return { items, pagination };
}

export async function fetchPreventivePlan(id) {
  const res = await api.get(`/preventive-plans/${id}`);
  return res.data;
}

export async function createPreventivePlan(data) {
  const res = await api.post('/preventive-plans', data);
  return res.data;
}

export async function updatePreventivePlan(id, data) {
  const res = await api.put(`/preventive-plans/${id}`, data);
  return res.data;
}

export async function deletePreventivePlan(id) {
  await api.delete(`/preventive-plans/${id}`);
}

export async function reactivatePreventivePlan(id) {
  const res = await api.post(`/preventive-plans/${id}/reactivate`);
  return res.data;
}

export async function patchPreventivePlanSteps(id, steps) {
  const res = await api.patch(`/preventive-plans/${id}/steps`, steps);
  return res.data;
}
