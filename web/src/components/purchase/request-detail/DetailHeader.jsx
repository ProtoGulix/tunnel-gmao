/**
 * @fileoverview En-tête du détail d'une demande d'achat
 * @module components/purchase/request-detail/DetailHeader
 */

import { useState } from 'react';
import PropTypes from 'prop-types';
import { Badge, Button, Flex, Heading, Separator, Text } from '@radix-ui/themes';
import { Package, ShoppingCart, Trash2, Edit2, AlertTriangle } from 'lucide-react';
import { usePermissions } from '@/auth/usePermissions';
import { PERM } from '@/auth/permissionCodes';
import DeleteConfirmDialog from './DeleteConfirmDialog';

function DetailActions({ item, onEdit, onDelete }) {
  const { can } = usePermissions();
  const isLocked = !item.is_editable;
  const isToQualify = !item.part && !item.stock_item;
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  return (
    <Flex gap="4" align="center">
      {onEdit && can(PERM.purchaseRequests.update) && (
        <Button
          size="2"
          variant="soft"
          color={isToQualify ? 'amber' : undefined}
          onClick={onEdit}
          disabled={isLocked}
          title={isLocked ? 'Non modifiable : demande d’achat dans un panier fournisseur actif' : undefined}
        >
          {isToQualify ? <><Package size={14} /> Qualifier</> : <><Edit2 size={14} /> Modifier</>}
        </Button>
      )}
      {onDelete && can(PERM.purchaseRequests.remove) && (
        <>
          <Separator orientation="vertical" size="4" style={{ height: 24 }} />
          <Button size="2" variant="soft" color="red" onClick={() => setDeleteConfirmOpen(true)}>
            <Trash2 size={14} /> Supprimer
          </Button>
          <DeleteConfirmDialog
            item={item}
            open={deleteConfirmOpen}
            onOpenChange={setDeleteConfirmOpen}
            onConfirm={() => { setDeleteConfirmOpen(false); onDelete(); }}
          />
        </>
      )}
    </Flex>
  );
}

DetailActions.propTypes = {
  item: PropTypes.object.isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
};

export default function DetailHeader({ item, onEdit, onDelete }) {
  return (
    <Flex
      align="center" justify="between" gap="2" wrap="wrap"
      p="4" m="-4" mb="0"
      style={{
        position: 'sticky', top: 0, zIndex: 1,
        background: 'var(--color-background)',
        borderBottom: '1px solid var(--gray-5)',
      }}
    >
      {/* Le code garde sa ligne ; les actions passent dessous si la place manque. */}
      <Flex align="center" gap="2" style={{ minWidth: 0, flex: '1 1 180px' }}>
        <ShoppingCart size={16} color="var(--blue-9)" />
        <Flex direction="column" gap="0" style={{ minWidth: 0 }}>
          <Heading as="h2" size="3" truncate title={item.code || item.item_label}>{item.code || item.item_label}</Heading>
          {item.code && <Text size="1" color="gray" truncate title={item.item_label}>{item.item_label}</Text>}
        </Flex>
        {item.urgent && <Badge color="red" variant="solid" size="1"><AlertTriangle size={10} /> Urgent</Badge>}
      </Flex>
      <DetailActions item={item} onEdit={onEdit} onDelete={onDelete} />
    </Flex>
  );
}

DetailHeader.propTypes = {
  item: PropTypes.object.isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
};
