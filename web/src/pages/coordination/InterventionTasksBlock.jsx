import { useState } from 'react';
import { Badge, Flex } from '@radix-ui/themes';
import { useInterventionTypeRefs } from '@/hooks/shared/useInterventionTypeRefs';
import { GroupCard } from '@/components/shared/GroupCard';
import GhostCreateRow from '@/components/tasks/GhostCreateRow';
import TaskErrorNotice from '@/components/tasks/TaskErrorNotice';
import { usePermissions } from '@/auth/usePermissions';
import { PERM } from '@/auth/permissionCodes';
import InlineIvStatus from './InlineIvStatus';
import InlineIvPriority from './InlineIvPriority';
import TaskListBody from './TaskListBody';

export default function InterventionTasksBlock({ intervention, users, onTaskCreated, onTaskStatusChanged, onTaskDeleted, onIvChanged }) {
  const { can } = usePermissions();
  const { colorOf } = useInterventionTypeRefs();
  const typeColor = colorOf(intervention.type);
  const tasks     = intervention.tasks ?? null;
  const planned   = tasks ? tasks.filter((t) => t.due_date)  : null;
  const unplanned = tasks ? tasks.filter((t) => !t.due_date) : null;
  const totalCount = tasks?.length ?? null;

  const [taskError, setTaskError] = useState(null);
  const lineProps = (task, isLast) => ({
    task, users, isLast, readOnly: false,
    onSaved: onTaskCreated,
    onStatusChange: (taskId, newStatus) => onTaskStatusChanged(intervention.id, taskId, newStatus),
    onDeleted: (taskId) => onTaskDeleted(intervention.id, taskId),
    onError: setTaskError,
  });

  return (
    <GroupCard
      code={intervention.code}
      title={intervention.title}
      titleItalic={false}
      badge={<Badge size="1" color={typeColor} variant="soft" style={{ flexShrink: 0 }}>{intervention.type}</Badge>}
      headerRight={
        <Flex gap="1" style={{ flexShrink: 0 }}>
          <InlineIvStatus   ivId={intervention.id} status={intervention.status}           onSaved={(updates) => onIvChanged(intervention.id, updates)} />
          <InlineIvPriority ivId={intervention.id} priority={intervention.priority ?? 'normal'} onSaved={(updates) => onIvChanged(intervention.id, updates)} />
        </Flex>
      }
      count={totalCount}
      countLabel="tâche"
    >
      <TaskListBody tasks={tasks} planned={planned} unplanned={unplanned} lineProps={lineProps} />
      <TaskErrorNotice message={taskError} onClose={() => setTaskError(null)} />
      {can(PERM.interventions.createTask) && (
        <GhostCreateRow interventionId={intervention.id} users={users} onCreated={(created) => onTaskCreated(created, intervention.id)} />
      )}
    </GroupCard>
  );
}
