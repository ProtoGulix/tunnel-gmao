/**
 * @fileoverview Carte « Intervention liée » du détail
 * @module components/purchase/request-detail/InterventionCard
 */

import PropTypes from 'prop-types';
import { Badge, Card, Flex, Text } from '@radix-ui/themes';
import { ExternalLink, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PRIORITY_CONFIG, STATUS_CONFIG } from '@/config/interventionTypes';
import { entityCodeUrl } from '@/components/shared/entityCodeUrl';
import { DetailRow, CardHeader } from './DetailRow';

// Libellés et couleurs : configuration des interventions (interventionTypes).
function priorityColorOf(priority) {
  return PRIORITY_CONFIG[priority?.toLowerCase()]?.color || 'gray';
}

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status];
  return (
    <Badge size="1" variant="soft" color={config?.color || 'gray'}>
      {config?.label || status.replace(/_/g, ' ')}
    </Badge>
  );
}
StatusBadge.propTypes = { status: PropTypes.string.isRequired };

function PriorityBadge({ priority }) {
  const config = PRIORITY_CONFIG[priority.toLowerCase()];
  return <Badge size="1" variant="soft" color={config?.color || 'gray'}>{config?.label || priority}</Badge>;
}
PriorityBadge.propTypes = { priority: PropTypes.string.isRequired };

function InterventionDetails({ intervention }) {
  return (
    <Flex direction="column" gap="1">
      <Flex align="center" gap="2" mb="1">
        <Badge size="1" variant="soft" color={priorityColorOf(intervention.priority)}>{intervention.code}</Badge>
        <Link to={entityCodeUrl('intervention', intervention.id)} style={{ display: 'flex', alignItems: 'center' }}>
          <ExternalLink size={12} color="var(--accent-9)" />
        </Link>
      </Flex>
      {intervention.title && <Text size="1" color="gray" mb="1">{intervention.title}</Text>}
      {intervention.status_actual && (
        <DetailRow label="Statut">
          <StatusBadge status={intervention.status_actual} />
        </DetailRow>
      )}
      {intervention.priority && (
        <DetailRow label="Priorité">
          <PriorityBadge priority={intervention.priority} />
        </DetailRow>
      )}
      {intervention.equipement && (
        <DetailRow label="Équipement">
          <Flex direction="column">
            <Text size="2" weight="medium">{intervention.equipement.code}</Text>
            <Text size="1" color="gray">{intervention.equipement.name}</Text>
          </Flex>
        </DetailRow>
      )}
    </Flex>
  );
}

InterventionDetails.propTypes = { intervention: PropTypes.object.isRequired };

export default function InterventionCard({ intervention }) {
  return (
    <Card size="2" variant="surface" style={{ overflow: 'hidden' }}>
      <CardHeader icon={Wrench} title="Intervention liée" />
      {intervention ? (
        <InterventionDetails intervention={intervention} />
      ) : (
        <Flex direction="column" align="center" justify="center" gap="1" py="4">
          <Wrench size={22} color="var(--gray-5)" />
          <Text size="1" color="gray">Aucune intervention liée</Text>
        </Flex>
      )}
    </Card>
  );
}

InterventionCard.propTypes = { intervention: PropTypes.object };
