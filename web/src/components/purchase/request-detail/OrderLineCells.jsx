/**
 * @fileoverview Cellules du tableau des lignes de panier
 * @module components/purchase/request-detail/OrderLineCells
 */

import PropTypes from 'prop-types';
import { Badge, Box, Checkbox, Flex, Text, Tooltip } from '@radix-ui/themes';
import { Link } from 'react-router-dom';
import HexBadge from '@/components/ui/HexBadge';
import { formatPrice } from '@/utils/formatPrice';

export function LineSelectedCheckbox({ line }) {
  return (
    <Box style={{ pointerEvents: 'none' }}>
      <Checkbox checked={!!line.is_selected} color={line.is_selected ? 'green' : 'gray'} />
    </Box>
  );
}

LineSelectedCheckbox.propTypes = { line: PropTypes.object.isRequired };

export function OrderNumberCell({ number, orderId }) {
  if (!number) return <Text size="1" color="gray">—</Text>;
  if (!orderId) return <Badge variant="outline" size="1" color="blue">{number}</Badge>;
  return (
    <Badge variant="outline" size="1" color="blue" asChild style={{ cursor: 'pointer' }}>
      <Link to={`/achats?tab=orders&order_id=${orderId}`} title="Voir le panier fournisseur">{number}</Link>
    </Badge>
  );
}

OrderNumberCell.propTypes = { number: PropTypes.string, orderId: PropTypes.string };

export function SupplierCell({ supplier }) {
  return (
    <Flex direction="column" gap="1">
      <Text size="2" weight="medium">{supplier?.name || '—'}</Text>
      {supplier?.code && <Text size="1" color="gray">{supplier.code}</Text>}
    </Flex>
  );
}

SupplierCell.propTypes = { supplier: PropTypes.object };

export function ManufacturerCell({ manufacturer, catalogRef }) {
  if (!manufacturer?.ref && !catalogRef) return <Text size="1" color="gray">—</Text>;
  return (
    <Flex direction="column" gap="1">
      {catalogRef && <Badge color="violet" variant="soft" size="1" style={{ width: 'fit-content' }}>{catalogRef}</Badge>}
      {manufacturer?.ref && manufacturer.ref !== catalogRef && (
        <Text size="1" weight="medium">{manufacturer.ref}</Text>
      )}
      {manufacturer?.name && <Text size="1" color="gray">{manufacturer.name}</Text>}
    </Flex>
  );
}

ManufacturerCell.propTypes = { manufacturer: PropTypes.object, catalogRef: PropTypes.string };

export function PriceCell({ value, bold }) {
  const isPriced = value != null;
  return (
    <Text size={isPriced ? '2' : '1'} weight={isPriced && bold ? 'medium' : undefined} color={isPriced ? undefined : 'gray'}>
      {formatPrice(value)}
    </Text>
  );
}

PriceCell.propTypes = { value: PropTypes.number, bold: PropTypes.bool };

export function OrderStatusBadge({ statusObj }) {
  if (!statusObj) return <Text size="1" color="gray">—</Text>;
  const badge = <HexBadge color={statusObj.color} label={statusObj.label || statusObj.code} />;
  if (!statusObj.description) return badge;
  return (
    <Tooltip content={statusObj.description}>
      <Box style={{ display: 'inline-block', cursor: 'help' }}>{badge}</Box>
    </Tooltip>
  );
}

OrderStatusBadge.propTypes = { statusObj: PropTypes.object };
