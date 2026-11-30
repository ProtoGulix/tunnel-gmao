/**
 * @fileoverview Ligne d'une demande à trancher : boutons en colonne à gauche (transitions permises
 * par l'API), puis titre (ouvre la demande) et repères.
 * @module components/home/DecisionRow
 */
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Badge, Button, Flex, Text } from '@radix-ui/themes';
import { entityCodeUrl } from '@/components/shared/entityCodeUrl';
import { ageInDays, canTransition, equipmentLabel } from '@/hooks/home/decisionQueue';

// Colonne de boutons de même largeur d'une ligne à l'autre
const BUTTONS_WIDTH = 96;
// Titre sur deux lignes au plus : une description de constat peut tenir un paragraphe
const CLAMP = { fontWeight: 500, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' };

export default function DecisionRow({ request, onAccept, onHold, onReject }) {
  const [busy, setBusy] = useState(false);
  const run = async (action) => {
    setBusy(true);
    try { await action(request); } finally { setBusy(false); }
  };
  const meta = [request.code, equipmentLabel(request.equipement), `${ageInDays(request.created_at)} j`].filter(Boolean).join(', ');
  return (
    <Flex asChild gap="3" py="3" align="start" style={{ borderBottom: '1px solid var(--gray-4)' }}>
      <article>
        <Flex direction="column" gap="1" style={{ width: BUTTONS_WIDTH, flexShrink: 0 }}>
          {canTransition(request, 'acceptee') && <Button size="1" disabled={busy} onClick={() => onAccept(request)}>Accepter</Button>}
          {canTransition(request, 'en_attente') && (
            <Button size="1" variant="soft" color="gray" disabled={busy} onClick={() => run(onHold)}>En attente</Button>
          )}
          {canTransition(request, 'rejetee') && (
            <Button size="1" variant="soft" color="red" disabled={busy} onClick={() => run(onReject)}>Rejeter</Button>
          )}
        </Flex>
        <div style={{ minWidth: 0 }}>
          <Link to={entityCodeUrl('intervention_request', request.id)} title={request.description} style={CLAMP}>
            {request.description || request.code || 'Demande'}
          </Link>
          <Flex align="center" gap="2" wrap="wrap" mt="1">
            {request.priorite === 'urgent' && <Badge color="red" variant="soft">Urgente</Badge>}
            {request.statut === 'en_attente' && <Badge color="gray" variant="soft">En attente</Badge>}
            <Text size="1" color="gray">{meta}</Text>
          </Flex>
        </div>
      </article>
    </Flex>
  );
}

DecisionRow.propTypes = {
  request: PropTypes.object.isRequired,
  onAccept: PropTypes.func.isRequired,
  onHold: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
};
