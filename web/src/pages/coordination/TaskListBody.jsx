import { Box, Flex, Spinner, Text } from '@radix-ui/themes';
import TaskLine from '@/components/tasks/TaskLine';

export default function TaskListBody({ tasks, planned, unplanned, lineProps }) {
  return (
    <>
      {tasks === null && (
        <Flex align="center" justify="center" py="2"><Spinner size="1" /></Flex>
      )}
      {tasks !== null && tasks.length === 0 && (
        <Box px="3" py="2"><Text size="1" color="gray">Aucune tâche ouverte</Text></Box>
      )}
      {planned && planned.map((task, i) => (
        <TaskLine key={task.id} {...lineProps(task, i === planned.length - 1 && !unplanned?.length)} />
      ))}
      {unplanned && unplanned.length > 0 && (
        <>
          <Flex align="center" gap="2" px="3" py="1" style={{ borderTop: planned?.length ? '1px solid var(--gray-4)' : undefined, borderBottom: '1px solid var(--gray-3)' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--gray-4)' }} />
            <Text size="1" color="gray" style={{ flexShrink: 0 }}>Sans échéance</Text>
            <div style={{ flex: 1, height: 1, background: 'var(--gray-4)' }} />
          </Flex>
          {unplanned.map((task, i) => (
            <TaskLine key={task.id} {...lineProps(task, i === unplanned.length - 1)} />
          ))}
        </>
      )}
    </>
  );
}
