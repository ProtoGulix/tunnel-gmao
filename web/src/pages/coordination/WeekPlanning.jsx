import { Flex, Spinner } from '@radix-ui/themes';
import { todayIso, getWeekDays } from '@/components/planning/planningUtils';
import TaskDayColumn from './TaskDayColumn';

export default function WeekPlanning({ monday, tasks, loading }) {
  const today = todayIso();
  const weekDays = getWeekDays(monday).slice(0, 5);

  if (loading) {
    return (
      <Flex align="center" justify="center" style={{ minHeight: 160 }}>
        <Spinner size="2" />
      </Flex>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: "var(--space-2)" }}>
      {weekDays.map((d) => (
        <TaskDayColumn key={d} dateStr={d} tasks={tasks} isToday={d === today} />
      ))}
    </div>
  );
}
