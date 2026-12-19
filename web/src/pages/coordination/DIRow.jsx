import { Badge, Button, Code, Flex, Text } from '@radix-ui/themes';
import { Plus } from 'lucide-react';
import { getDaysOpen } from './weekUtils';

export default function DIRow({ di, onClick, onCreateIntervention }) {
  const age = getDaysOpen(di.created_at);
  const eq = di.equipement ?? null;

  return (
    <Flex gap="2" direction="column" px="3" py="2" style={{ borderBottom: '1px solid var(--gray-4)' }}>
      <Flex align="center" gap="2">
        <Code size="1" color="gray" style={{ flexShrink: 0 }}>{di.code}</Code>
        {eq && (
          <Badge size="1" color="blue" variant="soft" style={{ flexShrink: 0 }}>
            {eq.code ?? eq.name}
          </Badge>
        )}
        <Badge size="1" color={age > 7 ? 'red' : age > 3 ? 'orange' : 'gray'} variant="soft" ml="auto" style={{ flexShrink: 0 }}>
          {age}j
        </Badge>
      </Flex>
      <Text
        size="2"
        onClick={onClick}
        style={{ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', cursor: 'pointer' }}
      >
        {di.description ?? '—'}
      </Text>
      <Flex align="center" justify="between">
        <Text size="1" color="gray">
          {di.demandeur_nom ?? '—'}
          {di.service?.label ? ` · ${di.service.label}` : ''}
        </Text>
        <Button
          size="1"
          variant="soft"
          color="gray"
          onClick={(e) => { e.stopPropagation(); onCreateIntervention(di); }}
        >
          <Plus size={11} />
          {"Créer l'intervention"}
        </Button>
      </Flex>
    </Flex>
  );
}
