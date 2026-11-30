import { Box, Flex, Text } from '@radix-ui/themes';
import { CalendarX2 } from 'lucide-react';
import TaskRow from './TaskRow';

const MAX_VISIBLE = 6;

export default function TaskDayColumn({ dateStr, tasks, isToday }) {
  const dayTasks = tasks.filter((t) => t.due_date === dateStr);
  const visible = dayTasks.slice(0, MAX_VISIBLE);
  const overflow = dayTasks.length - MAX_VISIBLE;

  const dayLabel = new Date(dateStr).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });

  return (
    <Box px="3" pb="2" style={{ borderRight: '1px solid var(--gray-4)', minWidth: 0 }}>
      <Flex align="baseline" justify="between" mb="2">
        <Text
          size="3"
          weight="bold"
          pb="1"
          style={{
            textTransform: 'capitalize',
            color: isToday ? 'var(--accent-11)' : undefined,
            borderBottom: isToday ? '2px solid var(--accent-9)' : '2px solid transparent',
          }}
        >
          {dayLabel}
        </Text>
        {dayTasks.length > 0 && <Text size="1" color="gray" weight="bold">{dayTasks.length}</Text>}
      </Flex>

      {dayTasks.length === 0 ? (
        <Flex direction="column" align="center" gap="1" py="4" style={{ opacity: 0.4 }}>
          <CalendarX2 size={22} color="var(--gray-9)" strokeWidth={1.5} />
          <Text size="1" color="gray">Aucune tâche</Text>
        </Flex>
      ) : (
        <>
          {visible.map((t) => <TaskRow key={t.id} task={t} />)}
          {overflow > 0 && (
            <Text as="div" size="1" color="gray" mt="1">
              +{overflow} autre{overflow > 1 ? 's' : ''}
            </Text>
          )}
        </>
      )}
    </Box>
  );
}
