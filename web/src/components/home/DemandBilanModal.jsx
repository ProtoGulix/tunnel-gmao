/**
 * @fileoverview Bilan détaillé des demandes à qualifier, en fenêtre depuis l'en-tête de l'accueil.
 * @module components/home/DemandBilanModal
 */
import { useRef } from 'react';
import PropTypes from 'prop-types';
import { Button, Dialog, Flex } from '@radix-ui/themes';
import DemandBilan from '@/components/home/DemandBilan';

export default function DemandBilanModal({ open, onOpenChange, stats }) {
  const closeRef = useRef(null);
  // Focus sur Fermer : sur la première aide, il ouvrirait une infobulle par-dessus le bilan
  const focusClose = (event) => { event.preventDefault(); closeRef.current?.focus(); };
  return (
    <Dialog.Root open={open && !!stats} onOpenChange={onOpenChange}>
      <Dialog.Content style={{ maxWidth: 960 }} onOpenAutoFocus={focusClose} aria-describedby={undefined}>
        <Dialog.Title>Bilan des demandes</Dialog.Title>
        {stats && <DemandBilan stats={stats} />}
        <Flex justify="end" mt="4">
          <Dialog.Close><Button ref={closeRef} variant="soft" color="gray">Fermer</Button></Dialog.Close>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}

DemandBilanModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  stats: PropTypes.object,
};
