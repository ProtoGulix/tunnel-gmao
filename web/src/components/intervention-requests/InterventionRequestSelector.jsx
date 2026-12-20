import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Badge, Box, Flex, Text, Tooltip } from '@radix-ui/themes';
import { Bot, ClipboardList, Flag } from 'lucide-react';
import { fetchInterventionRequests } from '@/api/intervention-requests';
import InterventionTypeLabel from '@/components/shared/InterventionTypeLabel';
import EntitySelectorCard from '@/components/ui/EntitySelectorCard';
import RequestPriorityBadge from '@/components/intervention-requests/RequestPriorityBadge';

function formatDay(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Corps de la carte : la description, ou l'origine pour une demande issue d'un constat
// (son détail est dans l'étape Constat de la frise)
function requestBody(req) {
  if (!req.source_intervention_id) return req.description;
  const origin = `Constat suite à ${req.source_intervention_code ?? "l'intervention"}`;
  return req.source_intervention_title ? `${origin} · ${req.source_intervention_title}` : origin;
}

function RequestHeader({ req }) {
  return (
    <Flex align="center" justify="between" gap="2">
      <Flex align="center" gap="2" style={{ minWidth: 0, overflow: 'hidden' }}>
        <Text size="1" weight="bold" style={{ fontFamily: 'monospace', color: 'var(--accent-11)', flexShrink: 0 }}>
          {req.code}
        </Text>
        {req.source_intervention_id && (
          <Badge size="1" variant="soft" color="gray" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <Flag size={10} />Constat
          </Badge>
        )}
        {req.is_system && (
          <Tooltip content="Demande générée automatiquement par le moteur préventif">
            <Badge color="gray" variant="soft" size="1" style={{ cursor: 'default', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Bot size={10} />Système
            </Badge>
          </Tooltip>
        )}
        {req.equipement?.code && (
          <Badge variant="solid" color="gray" size="1" style={{ fontFamily: 'monospace', flexShrink: 0 }}>
            {req.equipement.code}
          </Badge>
        )}
      </Flex>
      <Badge size="1" variant="soft" style={{ backgroundColor: req.statut_color + '22', color: req.statut_color, flexShrink: 0 }}>
        {req.statut_label}
      </Badge>
    </Flex>
  );
}
RequestHeader.propTypes = { req: PropTypes.object.isRequired };

function RequestFooter({ req }) {
  const service = req.service?.label ?? req.demandeur_service;
  return (
    <Flex align="center" justify="between" gap="2">
      <Text size="1" color="gray" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
        {req.demandeur_nom}{service ? ` — ${service}` : ''}
        {req.created_at ? ` · ${formatDay(req.created_at)}` : ''}
      </Text>
      <Flex align="center" gap="1" style={{ flexShrink: 0 }}>
        <RequestPriorityBadge priorite={req.priorite} />
        {req.suggested_type_inter && (
          <Badge color="blue" variant="soft" size="1" style={{ flexShrink: 0 }}>
            <InterventionTypeLabel code={req.suggested_type_inter} />
          </Badge>
        )}
      </Flex>
    </Flex>
  );
}
RequestFooter.propTypes = { req: PropTypes.object.isRequired };

function RequestRow({ req, isSelected, onToggle }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Box
      onClick={() => onToggle(isSelected ? null : req)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        cursor: 'pointer',
        padding: '10px 12px',
        borderBottom: '1px solid var(--gray-4)',
        background: isSelected ? 'var(--accent-3)' : hovered ? 'var(--gray-2)' : undefined,
        boxShadow: isSelected ? 'inset 3px 0 0 var(--accent-9)' : undefined,
        transition: 'background-color 0.15s',
      }}
    >
      <Flex direction="column" gap="1" style={{ minWidth: 0 }}>
        <RequestHeader req={req} />
        <Text size="2" weight="bold" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', overflowWrap: 'anywhere' }}>
          {requestBody(req)}
        </Text>
        <RequestFooter req={req} />
      </Flex>
    </Box>
  );
}

RequestRow.propTypes = {
  req: PropTypes.object.isRequired,
  isSelected: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
};

export default function InterventionRequestSelector({
  selectedId,
  onSelect,
  machineId = null,
  locked = false,
  lockedLabel,
  lockedIcon,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (locked) return;
    let cancelled = false;
    setLoading(true);
    const params = { limit: 100, excludeStatuses: 'rejetee,cloturee,acceptee' };
    if (machineId) params.machineId = machineId;
    fetchInterventionRequests(params)
      .then((res) => {
        if (cancelled) return;
        setItems(res.items ?? []);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [machineId, locked]);

  // Pas de création de DI depuis ce sélecteur : ce composant n'apparaît que
  // dans les écrans "créer une intervention" (sélection d'une DI existante
  // pour l'accepter immédiatement). Créer une DI ici sans intervention
  // associée doublonnait le formulaire de droite et pouvait laisser une DI
  // orpheline (non liée) — le seul point d'entrée pour signaler une DI
  // standalone est ailleurs dans l'app (hors de ce flux d'acceptation).
  return (
    <EntitySelectorCard
      title="Demandes ouvertes"
      icon={ClipboardList}
      items={items}
      loading={loading}
      selectedId={selectedId}
      onSelect={onSelect}
      renderRow={(req, isSelected, onSelect_) => (
        <RequestRow req={req} isSelected={isSelected} onToggle={onSelect_} />
      )}
      emptyMessage="Aucune demande ouverte"
      locked={locked}
      lockedLabel={lockedLabel}
      lockedIcon={lockedIcon ?? ClipboardList}
    />
  );
}

InterventionRequestSelector.propTypes = {
  selectedId: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
  machineId: PropTypes.string,
  locked: PropTypes.bool,
  lockedLabel: PropTypes.string,
  lockedIcon: PropTypes.elementType,
};
