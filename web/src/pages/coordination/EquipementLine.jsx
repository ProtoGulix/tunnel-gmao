import { Code, Flex, Text } from '@radix-ui/themes';
import { ClipboardList, Wrench } from 'lucide-react';
import { GroupCard } from '@/components/shared/GroupCard';
import CountIcon from './CountIcon';

const HEALTH_BAR_COLOR = {
  critical:    'var(--red-9)',
  warning:     'var(--yellow-9)',
  maintenance: 'var(--orange-9)',
  ok:          'var(--green-8)',
};

function EquipementCounts({ interCount, diCount }) {
  return (
    <Flex gap="2" style={{ flexShrink: 0 }}>
      {interCount > 0 && (
        <CountIcon icon={Wrench} count={interCount} label={`${interCount} intervention${interCount > 1 ? 's' : ''} ouverte${interCount > 1 ? 's' : ''}`} />
      )}
      {diCount > 0 && (
        <CountIcon icon={ClipboardList} count={diCount} color="amber" label={`${diCount} demande${diCount > 1 ? 's' : ''} à qualifier`} />
      )}
    </Flex>
  );
}

export default function EquipementLine({ eq, isSelected, onSelect, isLast }) {
  const health = eq.health?.level ?? 'ok';
  const interCount = eq._interventionCount ?? 0;
  const diCount = eq._diCount ?? 0;
  const barColor = HEALTH_BAR_COLOR[health] ?? 'var(--gray-6)';

  return (
    <GroupCard.Row
      accentColor={isSelected ? 'var(--accent-9)' : barColor}
      isLast={isLast}
      background={isSelected ? 'var(--accent-3)' : undefined}
      onClick={() => onSelect(isSelected ? null : eq.id)}
    >
      <Code size="1" color="gray" style={{ flexShrink: 0 }}>{eq.code ?? '—'}</Code>
      <Text size="2" truncate title={eq.name} style={{ flex: 1 }}>{eq.name}</Text>
      <EquipementCounts interCount={interCount} diCount={diCount} />
    </GroupCard.Row>
  );
}
