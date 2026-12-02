/**
 * @fileoverview Carte « Pièce catalogue » du détail
 * @module components/purchase/request-detail/StockItemCard
 */

import PropTypes from 'prop-types';
import { Badge, Card, Flex, Text } from '@radix-ui/themes';
import { ExternalLink, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DetailRow, CardHeader } from './DetailRow';

function NoPieceLinked() {
  return (
    <Flex direction="column" align="center" justify="center" gap="2" py="4">
      <Package size={22} color="var(--amber-7)" />
      <Text size="1" color="gray" align="center">
        Cette demande n&apos;est pas liée à une pièce du catalogue.
      </Text>
    </Flex>
  );
}

function PartCard({ part }) {
  return (
    <Flex direction="column" gap="1">
      <Flex align="center" gap="2" mb="1">
        <Link to={`/stock?q=${encodeURIComponent(part.internal_ref)}`} style={{ display: 'contents' }}>
          <Badge color="blue" variant="soft" size="1" style={{ cursor: 'pointer' }}>
            {part.internal_ref}
          </Badge>
        </Link>
        <Link to={`/stock?q=${encodeURIComponent(part.internal_ref)}`} style={{ display: 'flex', alignItems: 'center' }}>
          <ExternalLink size={12} color="var(--accent-9)" />
        </Link>
      </Flex>
      <Text size="2" weight="medium" mb="1">{part.display_name}</Text>
      {part.family_code && (
        <DetailRow label="Famille">
          <Text size="2">{part.family_code}{part.sub_family_code ? ` / ${part.sub_family_code}` : ''}</Text>
        </DetailRow>
      )}
      {part.location && <DetailRow label="Emplacement"><Text size="2">{part.location}</Text></DetailRow>}
      {part.supplier_refs_count != null && (
        <DetailRow label="Fournisseurs">
          <Text size="2">{part.supplier_refs_count} référencé{part.supplier_refs_count > 1 ? 's' : ''}</Text>
        </DetailRow>
      )}
    </Flex>
  );
}
PartCard.propTypes = { part: PropTypes.object.isRequired };

function LegacyStockItemCard({ stockItem }) {
  return (
    <Flex direction="column" gap="1">
      <Flex align="center" gap="2" mb="1">
        <Badge color="gray" variant="soft" size="1">{stockItem.ref}</Badge>
        <Text size="1" color="gray">(legacy)</Text>
      </Flex>
      <Text size="2" weight="medium" mb="1">{stockItem.name}</Text>
      {stockItem.family_code && (
        <DetailRow label="Famille">
          <Text size="2">{stockItem.family_code}{stockItem.sub_family_code ? ` / ${stockItem.sub_family_code}` : ''}</Text>
        </DetailRow>
      )}
    </Flex>
  );
}
LegacyStockItemCard.propTypes = { stockItem: PropTypes.object.isRequired };

export default function StockItemCard({ part, stockItem }) {
  return (
    <Card size="2" variant="surface" style={{ overflow: 'hidden' }}>
      <CardHeader icon={Package} title="Pièce catalogue" />
      {part ? (
        <PartCard part={part} />
      ) : stockItem ? (
        <LegacyStockItemCard stockItem={stockItem} />
      ) : (
        <NoPieceLinked />
      )}
    </Card>
  );
}

StockItemCard.propTypes = { part: PropTypes.object, stockItem: PropTypes.object };
