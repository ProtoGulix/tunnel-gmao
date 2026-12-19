import { Flex, Spinner, Tabs, Text } from '@radix-ui/themes';
import DIRow from './DIRow';

export default function DemandesTab({ ivLoading, equipDIs, onOpenDI, onCreateFromDI }) {
  return (
    <Tabs.Content value="di" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      {ivLoading && <Flex align="center" justify="center" style={{ height: 80 }}><Spinner size="2" /></Flex>}
      {!ivLoading && equipDIs.length === 0 && (
        <Flex align="center" justify="center" style={{ height: 80 }}>
          <Text size="2" color="gray">Aucune demande pour cet équipement</Text>
        </Flex>
      )}
      {!ivLoading && equipDIs.map((di) => (
        <DIRow key={di.id} di={di} onClick={() => onOpenDI(di.id)} onCreateIntervention={onCreateFromDI} />
      ))}
    </Tabs.Content>
  );
}
