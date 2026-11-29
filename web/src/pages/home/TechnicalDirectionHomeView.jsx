/**
 * @fileoverview Accueil « direction technique » : ce qui attend une décision (ADR 0047).
 * Bilan chiffré dans l'en-tête, demandes à trancher, blocages à voir avec l'acheteur et la production,
 * côté maintenance, où ça s'entasse.
 * @module pages/home/TechnicalDirectionHomeView
 */

import { useState } from 'react';
import { Box, Card, Flex, Grid, Text } from '@radix-ui/themes';
import { BarChart3, ClipboardList } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import LoadingState from '@/components/ui/LoadingState';
import SpontaneousInterventionRequestModal from '@/components/home/SpontaneousInterventionRequestModal';
import AcceptRequestModal from '@/components/home/AcceptRequestModal';
import QueueNotices from '@/components/home/QueueNotices';
import DemandBilan from '@/components/home/DemandBilan';
import ToDecideList from '@/components/home/ToDecideList';
import BlockCard from '@/components/home/BlockCard';
import MaintenanceSide from '@/components/home/MaintenanceSide';
import PileUp from '@/components/home/PileUp';
import { useDirectionHome } from '@/hooks/home/useDirectionHome';
import { useRequestQueueActions } from '@/hooks/home/useRequestQueueActions';
import { headerStats, purchaseCauses, productionCause } from '@/hooks/home/decisionQueue';

const partsCauses = (item) => purchaseCauses(item.purchase_requests);
const productionCauses = (item) => [productionCause(item.note)];
// Chiffre en couleur à la taille des autres (la variante `color` de l'en-tête est une pastille)
const toHeaderStat = (stat) => (stat.color
  ? { ...stat, render: <Text size="5" weight="bold" color={stat.color}>{stat.value}</Text> }
  : stat);

export default function TechnicalDirectionHomeView() {
  const home = useDirectionHome();
  const { stats, requests, blocages, maintenance, failed, reload } = home;
  const [createModal, setCreateModal] = useState(false);
  const [bilanOpen, setBilanOpen] = useState(false);
  const [accepting, setAccepting] = useState(null);
  const [actionError, setActionError] = useState(null);
  const actions = useRequestQueueActions({ onDone: reload });

  // Une décision refusée affiche son message ; la ligne ne quitte la liste qu'après succès
  const attempt = (decide) => async (...args) => {
    setActionError(null);
    try {
      return await decide(...args);
    } catch (err) {
      setActionError(err.message);
      return false;
    }
  };

  if (home.loading) return <LoadingState fullscreen message="Chargement…" />;
  const threshold = blocages.data?.threshold_days;

  return (
    <Flex direction="column" style={{ height: '100%', minHeight: 0, overflowY: 'auto' }}>
      <PageHeader
        title="Ce qui attend votre décision"
        subtitle="Direction technique"
        stats={headerStats(stats.data).map(toHeaderStat)}
        actions={[
          stats.data && {
            label: bilanOpen ? 'Masquer le bilan' : 'Bilan détaillé', icon: BarChart3,
            onClick: () => setBilanOpen(!bilanOpen),
          },
          { label: "Demande d'inter", icon: ClipboardList, onClick: () => setCreateModal(true) },
        ].filter(Boolean)}
      />
      <SpontaneousInterventionRequestModal open={createModal} onOpenChange={setCreateModal} onSuccess={reload} />
      <AcceptRequestModal request={accepting} onClose={() => setAccepting(null)} onCreated={reload} />
      <Flex direction="column" gap="4" px="4" pb="6">
        <QueueNotices actionError={actionError} failed={failed} />
        {bilanOpen && stats.data && <Card aria-label="Bilan détaillé"><DemandBilan stats={stats.data} /></Card>}
        <Grid columns={{ initial: '1', md: '3fr 2fr' }} gap="5" align="start">
          <ToDecideList
            requests={requests.items}
            buckets={stats.data?.age_buckets}
            actions={{ onAccept: setAccepting, onHold: attempt(actions.hold), onReject: attempt(actions.reject) }}
          />
          <Flex direction="column" gap="4" style={{ minWidth: 0 }}>
            {blocages.data && (
              <>
                <BlockCard
                  title="À voir avec l’acheteur" subject="parts" items={blocages.data.parts}
                  thresholdDays={threshold} causesOf={partsCauses}
                />
                <BlockCard
                  title="À voir avec la production" subject="production" items={blocages.data.production}
                  thresholdDays={threshold} causesOf={productionCauses}
                />
              </>
            )}
            <MaintenanceSide data={maintenance.data} />
            {stats.data && <Box><PileUp sites={stats.data.sites} equipments={stats.data.equipments} /></Box>}
          </Flex>
        </Grid>
      </Flex>
    </Flex>
  );
}
