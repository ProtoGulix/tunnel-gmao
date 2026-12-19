/**
 * @fileoverview Détail complet d'une demande d'achat (panel inline)
 * @module components/purchase/PurchaseRequestDetail
 */

import PropTypes from 'prop-types';
import { Box, Flex, Separator, Tabs } from '@radix-ui/themes';
import { PURCHASE_URGENCY } from '@/config/purchaseConfig';
import PurchaseEntityHistoryTab, { PURCHASE_ENTITY_TYPES } from '@/components/purchase/PurchaseEntityHistoryTab';
import DetailHeader from './request-detail/DetailHeader';
import DaInfoCard from './request-detail/DaInfoCard';
import InterventionCard from './request-detail/InterventionCard';
import StockItemCard from './request-detail/StockItemCard';
import OrderLinesSection from './request-detail/OrderLinesSection';

export default function PurchaseRequestDetail({ item, onEdit, onDelete }) {
  if (!item) return null;
  const urgency = PURCHASE_URGENCY[item.urgency] || PURCHASE_URGENCY.normal;
  const statusColor = item.derived_status?.color;
  const statusLabel = item.derived_status?.label || item.derived_status?.code || '—';

  return (
    <Box p="4">
      <Flex direction="column" gap="3">
        <DetailHeader item={item} onEdit={onEdit} onDelete={onDelete} />
        <Tabs.Root defaultValue="detail">
          <Tabs.List>
            <Tabs.Trigger value="detail">Détail</Tabs.Trigger>
            <Tabs.Trigger value="history">Historique</Tabs.Trigger>
          </Tabs.List>

          <Tabs.Content value="detail">
            <Flex direction="column" gap="3" pt="3">
              <Box style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-3)', alignItems: 'stretch' }}>
                <DaInfoCard item={item} urgency={urgency} statusColor={statusColor} statusLabel={statusLabel} />
                <InterventionCard intervention={item.intervention} />
                <StockItemCard part={item.part} stockItem={item.stock_item} />
              </Box>
              <Separator size="4" />
              <OrderLinesSection
                orderLines={item.order_lines || []}
                itemQuantity={item.quantity}
                itemUnit={item.unit}
              />
            </Flex>
          </Tabs.Content>

          <Tabs.Content value="history">
            <PurchaseEntityHistoryTab entityType={PURCHASE_ENTITY_TYPES.PURCHASE_REQUEST} entityId={item.id} />
          </Tabs.Content>
        </Tabs.Root>
      </Flex>
    </Box>
  );
}

PurchaseRequestDetail.propTypes = {
  item: PropTypes.object,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onRefresh: PropTypes.func,
};
