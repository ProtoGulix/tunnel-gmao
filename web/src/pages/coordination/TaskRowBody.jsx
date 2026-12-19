import { Badge, Box, Flex, Text } from '@radix-ui/themes';

export default function TaskRowBody({ task, initials, ivTitle }) {
  return (
    <Box flexGrow="1" px="2" py="1" style={{ minWidth: 0 }}>
      <Flex align="center" gap="1" style={{ minWidth: 0 }}>
        {initials && (
          <Badge size="1" color="blue" variant="soft" style={{ flexShrink: 0 }}>{initials}</Badge>
        )}
        <Text
          size="1"
          weight={task.status === 'in_progress' ? 'bold' : 'regular'}
          style={{ flex: 1, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}
        >
          {task.label ?? '—'}
        </Text>
      </Flex>

      {ivTitle && (
        <Text as="div" size="1" color="gray" mt="1" truncate title={ivTitle}>
          {ivTitle}
        </Text>
      )}
    </Box>
  );
}
