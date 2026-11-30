import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchInterventionTasksList } from '@/api/interventionTasks';
import { fetchInterventions } from '@/api/interventions';
import { fetchInterventionRequests } from '@/api/intervention-requests';
import { deriveInitials } from '@/components/tasks/taskUtils';

export function useEquipementDetail({ monday, friday, setWeekTasks, loadWeekTasks }) {
  const [selectedEquipId, setSelectedEquipId] = useState(null);
  const [ivList, setIvList] = useState([]);
  const [ivTasksMap, setIvTasksMap] = useState({});
  const [ivLoading, setIvLoading] = useState(false);

  const [equipDIs, setEquipDIs] = useState([]);
  const [activeTab, setActiveTab] = useState('interventions');

  // ── Load interventions + tasks for selected equipment ──────────────────────
  const loadIvTasks = useCallback(async (equipId) => {
    if (!equipId) { setIvList([]); setIvTasksMap({}); setEquipDIs([]); return; }
    setIvLoading(true);
    try {
      const [ivs, diRes] = await Promise.all([
        fetchInterventions({ equipementId: equipId, status: 'ouvert,attente_pieces,attente_prod', include: 'stats', limit: 100 }),
        fetchInterventionRequests({ machineId: equipId, statut: 'nouvelle', limit: 100 }).catch(() => ({ items: [] })),
      ]);

      setIvList(ivs);
      setEquipDIs(diRes.items ?? []);

      const taskResults = await Promise.allSettled(
        ivs.map(async (iv) => {
          const raw = await fetchInterventionTasksList({ intervention_id: iv.id, include_done: true, limit: 100 });
          const tasks = raw.flatMap((item) => Array.isArray(item.tasks) ? item.tasks : []);
          return { id: iv.id, tasks };
        })
      );
      const map = {};
      taskResults.forEach((r) => { if (r.status === 'fulfilled') map[r.value.id] = r.value.tasks; });
      setIvTasksMap(map);
    } catch {
      setIvList([]);
      setIvTasksMap({});
      setEquipDIs([]);
    } finally {
      setIvLoading(false);
    }
  }, []);

  const prevSelectedEquipId = useRef(null);
  useEffect(() => {
    if (selectedEquipId !== prevSelectedEquipId.current) {
      prevSelectedEquipId.current = selectedEquipId;
      loadIvTasks(selectedEquipId);
    }
  }, [selectedEquipId, loadIvTasks]);

  const handleTaskCreated = useCallback((created, ivId) => {
    if (created && ivId) {
      setIvTasksMap((prev) => ({
        ...prev,
        [ivId]: [...(prev[ivId] ?? []), created],
      }));
      if (created.due_date && created.due_date >= monday && created.due_date <= friday) {
        const iv = ivList.find((iv) => String(iv.id) === String(ivId));
        setWeekTasks((prev) => [
          ...prev,
          {
            ...created,
            _initials: deriveInitials(created.assigned_to) ?? '',
            _intervention: {
              id: String(ivId),
              code: iv?.code ?? '',
              title: iv?.title ?? '',
              equipement: iv?.equipement ?? null,
            },
          },
        ]);
      }
    } else {
      loadIvTasks(selectedEquipId);
      loadWeekTasks();
    }
  }, [ivList, setWeekTasks, monday, friday, loadIvTasks, loadWeekTasks, selectedEquipId]);

  const handleTaskStatusChanged = useCallback((ivId, taskId, newStatus) => {
    setIvTasksMap((prev) => ({
      ...prev,
      [ivId]: (prev[ivId] ?? []).map((t) =>
        String(t.id) === String(taskId) ? { ...t, status: newStatus } : t
      ),
    }));
  }, []);

  const handleTaskDeleted = useCallback((ivId, taskId) => {
    setIvTasksMap((prev) => ({
      ...prev,
      [ivId]: (prev[ivId] ?? []).filter((t) => String(t.id) !== String(taskId)),
    }));
  }, []);

  const handleIvChanged = useCallback((ivId, updates) => {
    setIvList((prev) => prev.map((iv) =>
      String(iv.id) === String(ivId) ? { ...iv, ...updates } : iv
    ));
  }, []);

  const handleCreateSuccess = useCallback(() => {
    loadWeekTasks();
    if (selectedEquipId) loadIvTasks(selectedEquipId);
  }, [loadWeekTasks, loadIvTasks, selectedEquipId]);

  return {
    selectedEquipId, setSelectedEquipId, ivList, ivTasksMap, ivLoading, equipDIs, activeTab, setActiveTab,
    handleTaskCreated, handleTaskStatusChanged, handleTaskDeleted, handleIvChanged, handleCreateSuccess,
  };
}
