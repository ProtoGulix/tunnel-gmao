import { Box, Flex, Spinner, Tabs, Text } from '@radix-ui/themes';
import InterventionTasksBlock from './InterventionTasksBlock';

export default function InterventionsTab({ ivLoading, ivList, ivTasksMap, users, handlers }) {
  const { handleTaskCreated, handleTaskStatusChanged, handleTaskDeleted, handleIvChanged } = handlers;

  return (
    <Tabs.Content value="interventions" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      <Box px="3" py="2">
        {ivLoading && <Flex align="center" justify="center" style={{ height: 80 }}><Spinner size="2" /></Flex>}
        {!ivLoading && ivList.length === 0 && (
          <Flex align="center" justify="center" style={{ height: 80 }}>
            <Text size="2" color="gray">Aucune intervention ouverte</Text>
          </Flex>
        )}
        {!ivLoading && ivList.map((iv) => (
          <InterventionTasksBlock
            key={iv.id}
            intervention={{ ...iv, tasks: ivTasksMap[iv.id] ?? null }}
            users={users}
            onTaskCreated={handleTaskCreated}
            onTaskStatusChanged={handleTaskStatusChanged}
            onTaskDeleted={handleTaskDeleted}
            onIvChanged={handleIvChanged}
          />
        ))}
      </Box>
    </Tabs.Content>
  );
}
