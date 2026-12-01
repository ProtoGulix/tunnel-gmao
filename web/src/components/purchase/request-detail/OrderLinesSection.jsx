/**
 * @fileoverview Paniers fournisseurs liés à la demande
 * @module components/purchase/request-detail/OrderLinesSection
 */

import PropTypes from 'prop-types';
import { Box, Button, Card, Flex, Heading, Table, Text } from '@radix-ui/themes';
import { ShoppingCart, Scale } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { isConsultationLost } from '@/components/purchase/SupplierOrderLines';
import {
  LineSelectedCheckbox, OrderNumberCell, SupplierCell, ManufacturerCell, PriceCell, OrderStatusBadge,
} from './OrderLineCells';

function OrderLineRow({ line, itemQuantity, itemUnit }) {
  const price = line.unit_price ?? line.quote_price;
  const qty = line.quantity_allocated ?? itemQuantity;
  const total = line.total_price ?? (price != null ? price * qty : null);

  // Même logique que le détail du panier fournisseur : vert si cette ligne a gagné la
  // consultation, grisée si un panier concurrent a été sélectionné à sa place, neutre sinon.
  const lost = isConsultationLost(line, line.is_selected);
  const rowStyle = line.is_selected
    ? { background: 'var(--green-2)' }
    : undefined;
  const fade = lost ? { opacity: 0.45 } : undefined;

  return (
    <Table.Row style={rowStyle}>
      <Table.Cell><LineSelectedCheckbox line={line} /></Table.Cell>
      <Table.Cell style={fade}><OrderNumberCell number={line.supplier_order_number} orderId={line.supplier_order_id} /></Table.Cell>
      <Table.Cell style={fade}><SupplierCell supplier={line.supplier} /></Table.Cell>
      <Table.Cell style={fade}><OrderStatusBadge statusObj={line.supplier_order_status} /></Table.Cell>
      <Table.Cell style={fade}><ManufacturerCell manufacturer={line.manufacturer} catalogRef={line.catalog_ref} /></Table.Cell>
      <Table.Cell style={fade} align="center"><Text size="2">{qty} {itemUnit || 'pcs'}</Text></Table.Cell>
      <Table.Cell style={fade} align="right"><PriceCell value={price} /></Table.Cell>
      <Table.Cell style={fade} align="right"><PriceCell value={total} bold /></Table.Cell>
    </Table.Row>
  );
}

OrderLineRow.propTypes = {
  line: PropTypes.object.isRequired,
  itemQuantity: PropTypes.number,
  itemUnit: PropTypes.string,
};

export default function OrderLinesSection({ orderLines, itemQuantity, itemUnit }) {
  const navigate = useNavigate();
  const canCompare = orderLines.length >= 2;

  const handleOpenComparator = () => {
    // supplier_order_id est le FK exposé par le backend sur chaque ligne (non nullable)
    const orderIds = orderLines.map((l) => l.supplier_order_id).filter(Boolean);
    const params = new URLSearchParams({ tab: 'comparateur', orders: orderIds.join(',') });
    navigate(`/achats?${params.toString()}`);
  };

  return (
    <Box>
      <Flex align="center" justify="between" mb="2">
        <Flex align="center" gap="2">
          <ShoppingCart size={14} color="var(--gray-9)" />
          <Heading as="h3" size="2" color="gray">
            Paniers fournisseurs {orderLines.length > 0 && `(${orderLines.length})`}
          </Heading>
        </Flex>
        {canCompare && (
          <Button size="1" variant="soft" color="blue" onClick={handleOpenComparator}>
            <Scale size={11} /> Voir dans le comparateur
          </Button>
        )}
      </Flex>

      {orderLines.length === 0 ? (
        <Card size="2" variant="surface">
          <Flex direction="column" align="center" justify="center" gap="2" py="5">
            <ShoppingCart size={28} color="var(--gray-5)" />
            <Text size="2" weight="medium" color="gray">Cette demande d&apos;achat n&apos;est dans aucun panier fournisseur</Text>
            <Text size="1" color="gray">Le responsable achats devra dispatcher cette demande.</Text>
          </Flex>
        </Card>
      ) : (
        <Card size="1" variant="surface" style={{ overflow: 'auto' }}>
          <Table.Root size="1">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeaderCell width="1" />
                <Table.ColumnHeaderCell>N° panier</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>Fournisseur</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>Statut</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>Réf. catalogue / fab.</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell align="center">Quantité</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell align="right">Prix u.</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell align="right">Total</Table.ColumnHeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {orderLines.map((line, i) => (
                <OrderLineRow
                  key={line.id || i}
                  line={line}
                  itemQuantity={itemQuantity}
                  itemUnit={itemUnit}
                />
              ))}
            </Table.Body>
          </Table.Root>
        </Card>
      )}
    </Box>
  );
}

OrderLinesSection.propTypes = {
  orderLines: PropTypes.array.isRequired,
  itemQuantity: PropTypes.number,
  itemUnit: PropTypes.string,
};
