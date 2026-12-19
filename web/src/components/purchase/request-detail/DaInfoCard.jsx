/**
 * @fileoverview Carte « Demande d'achat » du détail
 * @module components/purchase/request-detail/DaInfoCard
 */

import PropTypes from 'prop-types';
import { Badge, Card, Flex, Text } from '@radix-ui/themes';
import { ShoppingCart, AlertTriangle } from 'lucide-react';
import HexBadge from '@/components/ui/HexBadge';
import { DetailRow, CardHeader } from './DetailRow';

function formatUserRef(user) {
  if (!user) return null;
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ');
  return user.initial ? `${user.initial} - ${fullName}` : fullName;
}

function resolveRequester(item) {
  return formatUserRef(item.requested_by_user) || item.requester_name || item.requested_by || '—';
}

function resolveApprover(item) {
  return formatUserRef(item.approver_user) || item.approver_name;
}

export default function DaInfoCard({ item, urgency, statusColor, statusLabel }) {
  const requester = resolveRequester(item);
  const approver = resolveApprover(item);
  return (
    <Card size="2" variant="surface" style={{ overflow: 'hidden' }}>
      <CardHeader icon={ShoppingCart} title="Demande d'achat" color="var(--blue-9)" />
      <Flex direction="column" gap="1">
        <Flex gap="1" wrap="wrap" mb="1">
          <HexBadge color={statusColor} label={statusLabel} />
          <Badge color={urgency.color} variant="soft" size="1">{urgency.label}</Badge>
          {item.urgent && <Badge color="red" variant="solid" size="1"><AlertTriangle size={10} /> Urgent</Badge>}
        </Flex>
        <DetailRow label="Quantité"><Text size="2" weight="medium">{item.quantity} {item.unit || 'pcs'}</Text></DetailRow>
        <DetailRow label="Demandeur"><Text size="2">{requester}</Text></DetailRow>
        {approver && <DetailRow label="Approbateur"><Text size="2">{approver}</Text></DetailRow>}
        {item.workshop && <DetailRow label="Atelier"><Text size="2">{item.workshop}</Text></DetailRow>}
        {item.reason && <DetailRow label="Motif"><Text size="2" color="gray">{item.reason}</Text></DetailRow>}
        {item.notes && <DetailRow label="Notes"><Text size="2" color="gray">{item.notes}</Text></DetailRow>}
        <DetailRow label="Créée le">
          <Text size="2" color="gray" wrap="nowrap">
            {item.created_at ? new Date(item.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
          </Text>
        </DetailRow>
      </Flex>
    </Card>
  );
}

DaInfoCard.propTypes = {
  item: PropTypes.object.isRequired,
  urgency: PropTypes.object.isRequired,
  statusColor: PropTypes.string,
  statusLabel: PropTypes.string.isRequired,
};
