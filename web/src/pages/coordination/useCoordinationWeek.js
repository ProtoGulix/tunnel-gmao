import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchInterventionTasksList } from '@/api/interventionTasks';
import { getMondayOf, addDays, todayIso } from '@/components/planning/planningUtils';
import { getISOWeekString, mondayFromISOWeek } from './weekUtils';

export function useCoordinationWeek() {
  const [searchParams, setSearchParams] = useSearchParams();
  const today = todayIso();
  const currentMonday = getMondayOf(today);

  const weekParam = searchParams.get('week');
  const [monday, setMondayState] = useState(() =>
    weekParam ? mondayFromISOWeek(weekParam) : currentMonday
  );

  const friday = addDays(monday, 4);

  const setMonday = useCallback((m) => {
    setMondayState(m);
    setSearchParams((prev) => { prev.set('week', getISOWeekString(m)); return prev; }, { replace: true });
  }, [setSearchParams]);

  const [weekTasks, setWeekTasks] = useState([]);
  const [weekTasksLoading, setWeekTasksLoading] = useState(false);

  // ── Load week tasks ────────────────────────────────────────────────────────
  const loadWeekTasks = useCallback(async () => {
    setWeekTasksLoading(true);
    try {
      const raw = await fetchInterventionTasksList({
        due_date_after: monday,
        due_date_before: friday,
        include_done: true,
        limit: 200,
      });
      const flat = raw.flatMap((item) =>
        (Array.isArray(item.tasks) ? item.tasks : []).map((task) => {
          const at = task.assigned_to;
          const initials = at
            ? (at.initials || `${at.first_name?.[0] ?? ''}${at.last_name?.[0] ?? ''}`).toUpperCase()
            : (task.assigned_to_initials ?? task.tech_initials ?? '');
          return {
            ...task,
            _initials: initials,
            _intervention: {
              id: item.id,
              code: item.code,
              title: item.title,
              equipement: item.equipement ?? null,
            },
          };
        })
      );
      setWeekTasks(flat);
    } catch {
      setWeekTasks([]);
    } finally {
      setWeekTasksLoading(false);
    }
  }, [monday, friday]);

  useEffect(() => { loadWeekTasks(); }, [loadWeekTasks]);
  return { monday, friday, currentMonday, setMonday, weekTasks, setWeekTasks, weekTasksLoading, loadWeekTasks };
}
