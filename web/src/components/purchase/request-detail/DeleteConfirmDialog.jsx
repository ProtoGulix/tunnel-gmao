/**
 * @fileoverview Confirmation de suppression d'une demande d'achat
 * @module components/purchase/request-detail/DeleteConfirmDialog
 */

import PropTypes from 'prop-types';
import { AlertDialog, Button, Flex, Text } from '@radix-ui/themes';
import { Trash2 } from 'lucide-react';

function describeLinkedOrderLines(orderLines) {
  const count = orderLines?.length ?? 0;
  if (count === 0) return null;
  const plural = count > 1 ? 's' : '';
  return `${count} ligne${plural} de panier fournisseur associée${plural}`;
}

function describeLinkedPart(item) {
  if (item.part?.internal_ref) return `la référence pièce liée ${item.part.internal_ref}`;
  if (item.stock_item?.ref) return `la référence stock liée ${item.stock_item.ref}`;
  return null;
}

function buildDeleteConsequences(item) {
  return [
    item.intervention?.code ? `l'intervention liée ${item.intervention.code}` : null,
    describeLinkedPart(item),
    describeLinkedOrderLines(item.order_lines),
  ].filter(Boolean);
}

export default function DeleteConfirmDialog({ item, open, onOpenChange, onConfirm }) {
  const consequences = buildDeleteConsequences(item);
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Content maxWidth="480px">
        <AlertDialog.Title>Supprimer {item.code || item.item_label}</AlertDialog.Title>
        <AlertDialog.Description size="2">
          <Text weight="bold">{item.code || item.item_label}</Text> ({item.item_label}) sera supprimée définitivement.
          {consequences.length > 0 && (
            <>
              {' '}Cette suppression n&apos;affectera pas {consequences.join(', ')}, qui resteront liés à leur propre historique.
            </>
          )}
          {' '}Cette action est irréversible.
        </AlertDialog.Description>
        <Flex gap="3" mt="4" justify="end">
          <AlertDialog.Cancel>
            <Button variant="soft" color="gray">Annuler</Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action>
            <Button variant="solid" color="red" onClick={onConfirm}>
              <Trash2 size={14} /> Supprimer définitivement
            </Button>
          </AlertDialog.Action>
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
DeleteConfirmDialog.propTypes = {
  item: PropTypes.object.isRequired,
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};
