/**
 * @fileoverview Contenu master-detail de l'onglet Interventions (page liste)
 * @module components/interventions/InterventionsTabContent
 */

import { useState, useMemo, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import FacetSelect from '@/components/ui/FacetSelect';
import { Box, Button, Flex, Text } from '@radix-ui/themes';
import { Wrench } from 'lucide-react';
import MasterDetailLayout from '@/components/ui/MasterDetailLayout';
import ErrorState from '@/components/ui/ErrorState';
import InterventionDetailPanel from '@/components/interventions/InterventionDetailPanel';
import { useInterventionsList } from '@/hooks/interventions/useInterventionsList';
import InterventionListItem from '@/components/interventions/InterventionListItem';

/* ── Séparateur de groupe ───────────────────────────────────────────────── */
function GroupHeader({ label, count, color }) {
  return (
    <Flex align="center" gap="2" px="3" py="1" style={{ background: 'var(--gray-3)', borderBottom: '1px solid var(--gray-4)', flexShrink: 0 }}>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
      <Text size="1" weight="bold" color="gray">{label}</Text>
      <Text size="1" color="gray">({count})</Text>
    </Flex>
  );
}
GroupHeader.propTypes = { label: PropTypes.string.isRequired, count: PropTypes.number.isRequired, color: PropTypes.string.isRequired };

/* Présentation des groupes (la règle et les effectifs viennent de l'API) ; « Tout » les empile */
const GROUP_STYLE = {
  actionnable: { label: 'À faire maintenant', color: 'var(--red-9)' },
  bloque: { label: 'Bloqué', color: 'var(--amber-9)' },
  projet: { label: 'Projets / Support', color: 'var(--violet-9)' },
  archive: { label: 'À archiver', color: 'var(--gray-6)' },
};

/* ── Contenu de l'onglet Interventions ──────────────────────────────────── */
export default function InterventionsTabContent({ selectedId, onSelect, onCreate, refreshToken }) {
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('actionnable');
  const { items, groupFacets, total, loading, loadingMore, error, hasMore, loadMore, refetch } =
    useInterventionsList({ search, group });

  // Relance la liste quand la page change refreshToken (marquage de masse), sauf au montage
  const lastToken = useRef(refreshToken);
  useEffect(() => {
    if (lastToken.current === refreshToken) return;
    lastToken.current = refreshToken;
    refetch();
  }, [refreshToken]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Liste maître : le groupe choisi seul, ou tous avec leurs séparateurs (déjà dans l'ordre de l'API) */
  const masterList = useMemo(() => {
    const counts = Object.fromEntries(groupFacets.map((g) => [g.code, g.count]));
    const rows = [];
    let current = null;
    items.forEach((interv) => {
      if (!group && interv.group !== current) {
        current = interv.group;
        const style = GROUP_STYLE[current];
        if (style) {
          rows.push(<GroupHeader key={`hdr-${current}`} label={style.label} count={counts[current] ?? 0} color={style.color} />);
        }
      }
      rows.push(
        <InterventionListItem
          key={interv.id}
          interv={interv}
          isSelected={String(interv.id) === String(selectedId)}
          onClick={() => onSelect(interv)}
        />
      );
    });
    if (hasMore) {
      rows.push(
        <Flex key="more" justify="center" py="2">
          <Button size="1" variant="soft" color="gray" loading={loadingMore} onClick={loadMore}>
            Afficher la suite ({total - items.length})
          </Button>
        </Flex>
      );
    }
    return rows;
  }, [items, groupFacets, group, selectedId, hasMore, loadingMore, total]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <Box px="4" pt="3" style={{ flex: 1, minHeight: 500, overflow: 'hidden' }}>
      <MasterDetailLayout
        freeDetail
        ratio="35% 1fr"
        masterProps={{
          icon: Wrench,
          title: 'Interventions',
          count: total,
          search,
          onSearchChange: setSearch,
          loading,
          children: masterList,
          headerExtra: (
            <FacetSelect
              value={group}
              onChange={setGroup}
              options={groupFacets}
              allLabel="Tout"
              ariaLabel="Groupe d'interventions"
              allLast
            />
          ),
        }}
        detailChildren={selectedId ? (
          <InterventionDetailPanel
            id={selectedId}
            onDeleted={onCreate}
            onRefreshList={refetch}
          />
        ) : null}
        emptyLabel="Sélectionnez une intervention pour voir son détail"
      />
    </Box>
  );
}

InterventionsTabContent.propTypes = {
  selectedId: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
  onCreate: PropTypes.func.isRequired,
  refreshToken: PropTypes.number,
};
