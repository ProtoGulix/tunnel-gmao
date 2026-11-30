import { Code, Flex } from '@radix-ui/themes';
import TaskRowBody from './TaskRowBody';

const TYPE_BORDER_COLOR = {
  PRE: 'var(--green-9)',
  CUR: 'var(--red-9)',
  PRO: 'var(--violet-9)',
};

function typeKeyOf(code) {
  return code.includes('-PRE-') ? 'PRE' : code.includes('-CUR-') ? 'CUR' : code.includes('-PRO-') ? 'PRO' : '';
}

function initialsOf(task) {
  return (task._initials || (task.assigned_to_initials ?? task.tech_initials ?? '')).toUpperCase();
}

export default function TaskRow({ task }) {
  const iv          = task._intervention ?? {};
  const initials    = initialsOf(task);
  const ivTitle     = iv.title ?? null;
  const eqCode      = iv.equipement?.code ?? null;

  const borderColor = TYPE_BORDER_COLOR[typeKeyOf(iv.code ?? '')] ?? 'var(--gray-6)';

  return (
    <Flex
      align="stretch"
      mb="1"
      style={{
        border: '1px solid var(--gray-4)',
        borderLeft: `2px solid ${borderColor}`,
        borderRadius: 'var(--radius-2)',
        background: 'var(--color-panel-solid)',
        minWidth: 0,
        overflow: 'hidden',
      }}
    >
      {eqCode && (
        <Flex align="center" justify="center" px="2" style={{ borderRight: '1px solid var(--gray-4)', background: 'var(--gray-2)', flexShrink: 0 }}>
          <Code size="1" variant="ghost" color="gray">{eqCode}</Code>
        </Flex>
      )}
      <TaskRowBody task={task} initials={initials} ivTitle={ivTitle} />
    </Flex>
  );
}
