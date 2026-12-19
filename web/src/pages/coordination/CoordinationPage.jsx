import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Flex, IconButton, Tooltip } from '@radix-ui/themes';
import { ChevronLeft, ChevronRight, CalendarDays, Plus } from 'lucide-react';
import InterventionCreateModal from '@/components/interventions/InterventionCreateModal';
import PageHeader from '@/components/layout/PageHeader';
import { useUsers } from '@/components/tasks/GhostCreateRow';
import { addDays } from '@/components/planning/planningUtils';
import { formatSubtitle } from './weekUtils';
import { useCoordinationWeek } from './useCoordinationWeek';
import { useCoordinationEquipements } from './useCoordinationEquipements';
import { useEquipementDetail } from './useEquipementDetail';
import WeekPlanning from './WeekPlanning';
import EquipementsPanel from './EquipementsPanel';
import EquipementDetail from './EquipementDetail';

export default function CoordinationPage() {
  const navigate = useNavigate();
  const users = useUsers();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const week = useCoordinationWeek();
  const { monday, friday, currentMonday, setMonday } = week;
  const { equipements, equipeLoading } = useCoordinationEquipements();
  const detail = useEquipementDetail(week);

  const subtitle = formatSubtitle(monday, friday);

  const prevWeek = () => setMonday(addDays(monday, -7));
  const nextWeek = () => setMonday(addDays(monday, 7));
  const goToday  = () => setMonday(currentMonday);
  const isCurrentWeek = monday === currentMonday;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* ── Header page ──────────────────────────────────────────────────────── */}
      <PageHeader
        title="Coordination"
        subtitle={subtitle}
        icon={CalendarDays}
        noMargin
        actions={[
          {
            label: (
              <Flex align="center" gap="2">
                <Tooltip content="Semaine précédente">
                  <IconButton size="2" variant="soft" color="gray" aria-label="Semaine précédente" onClick={prevWeek}>
                    <ChevronLeft size={16} />
                  </IconButton>
                </Tooltip>
                <Button size="2" variant="soft" color="gray" onClick={goToday} disabled={isCurrentWeek}>
                  {"Aujourd'hui"}
                </Button>
                <Tooltip content="Semaine suivante">
                  <IconButton size="2" variant="soft" color="gray" aria-label="Semaine suivante" onClick={nextWeek}>
                    <ChevronRight size={16} />
                  </IconButton>
                </Tooltip>
              </Flex>
            ),
          },
          {
            label: (
              <Button size="2" variant="solid" onClick={() => setCreateModalOpen(true)}>
                <Plus size={14} />
                Nouvelle intervention
              </Button>
            ),
          },
        ]}
      />

      {/* ── Planning semaine ─────────────────────────────────────────────────── */}
      <Box px="4" py="3" style={{ flexShrink: 0, overflowX: 'auto' }}>
        <WeekPlanning
          monday={monday}
          tasks={week.weekTasks}
          loading={week.weekTasksLoading}
        />
      </Box>

      {/* ── Trois panneaux ───────────────────────────────────────────────────── */}
      <div style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)', borderTop: '1px solid var(--gray-4)' }}>
        <EquipementsPanel
          equipements={equipements}
          equipeLoading={equipeLoading}
          selectedEquipId={detail.selectedEquipId}
          onSelect={detail.setSelectedEquipId}
        />
        <EquipementDetail
          detail={detail}
          users={users}
          onCreateFromDI={() => setCreateModalOpen(true)}
          onOpenDI={(id) => navigate(`/briefing/di/${id}`)}
        />
      </div>

      {/* ── Modal création intervention ───────────────────────────────────────── */}
      <InterventionCreateModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSuccess={detail.handleCreateSuccess}
      />

    </div>
  );
}
