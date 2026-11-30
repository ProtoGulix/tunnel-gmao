import { Box, Flex, Tabs, Text } from '@radix-ui/themes';
import { ClipboardList, MousePointerClick, Wrench } from 'lucide-react';
import CountIcon from './CountIcon';
import InterventionsTab from './InterventionsTab';
import DemandesTab from './DemandesTab';

export default function EquipementDetail({ detail, users, onOpenDI, onCreateFromDI }) {
  const {
    selectedEquipId, ivList, ivTasksMap, ivLoading, equipDIs, activeTab, setActiveTab,
    handleTaskCreated, handleTaskStatusChanged, handleTaskDeleted, handleIvChanged,
  } = detail;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0, minWidth: 0 }}>
      {!selectedEquipId ? (
        <Flex direction="column" align="center" justify="center" gap="2" style={{ flex: 1 }}>
          {/* Même état vide que MasterDetailLayout (page de référence Interventions). */}
          <MousePointerClick size={32} color="var(--gray-7)" />
          <Text size="2" color="gray">Sélectionnez un équipement</Text>
        </Flex>
      ) : (
        <Tabs.Root value={activeTab} onValueChange={setActiveTab} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <Box px="3" style={{ flexShrink: 0, background: 'var(--gray-2)' }}>
            <Tabs.List>
              <Tabs.Trigger value="interventions">
                Interventions
                {!ivLoading && ivList.length > 0 && (
                  <CountIcon icon={Wrench} count={ivList.length} ml="2" label={`${ivList.length} intervention${ivList.length > 1 ? 's' : ''} ouverte${ivList.length > 1 ? 's' : ''}`} />
                )}
              </Tabs.Trigger>
              <Tabs.Trigger value="di">
                Demandes
                {!ivLoading && equipDIs.length > 0 && (
                  <CountIcon icon={ClipboardList} count={equipDIs.length} color="amber" ml="2" label={`${equipDIs.length} demande${equipDIs.length > 1 ? 's' : ''} à qualifier`} />
                )}
              </Tabs.Trigger>
            </Tabs.List>
          </Box>

          <InterventionsTab
            ivLoading={ivLoading}
            ivList={ivList}
            ivTasksMap={ivTasksMap}
            users={users}
            handlers={{ handleTaskCreated, handleTaskStatusChanged, handleTaskDeleted, handleIvChanged }}
          />

          <DemandesTab ivLoading={ivLoading} equipDIs={equipDIs} onOpenDI={onOpenDI} onCreateFromDI={onCreateFromDI} />
        </Tabs.Root>
      )}
    </div>
  );
}
