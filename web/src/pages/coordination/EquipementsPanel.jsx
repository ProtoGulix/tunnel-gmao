import { Flex, Spinner } from '@radix-ui/themes';
import { GroupCard } from '@/components/shared/GroupCard';
import EquipementLine from './EquipementLine';

export default function EquipementsPanel({ equipements, equipeLoading, selectedEquipId, onSelect }) {
  return (
    <Flex direction="column" px="2" py="3" style={{ borderRight: '1px solid var(--gray-4)', minHeight: 0 }}>
      <GroupCard
        title="Équipements"
        titleItalic={false}
        count={equipeLoading ? null : equipements.length}
        countLabel={equipements.length > 1 ? 'équipements' : 'équipement'}
        style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', marginBottom: 0, overflow: 'hidden' }}
      >
        {equipeLoading ? (
          <Flex align="center" justify="center" py="4"><Spinner size="2" /></Flex>
        ) : (
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {equipements.map((eq, i) => (
              <EquipementLine
                key={eq.id}
                eq={eq}
                isSelected={selectedEquipId === eq.id}
                onSelect={onSelect}
                isLast={i === equipements.length - 1}
              />
            ))}
          </div>
        )}
      </GroupCard>
    </Flex>
  );
}
