/**
 * @fileoverview « Voir les N autres » / « Réduire » sous une liste tronquée de l'accueil.
 * @module components/home/ShowMoreButton
 */
import PropTypes from 'prop-types';
import { Button } from '@radix-ui/themes';

export default function ShowMoreButton({ hidden, expanded, onToggle }) {
  if (hidden <= 0) return null;
  return (
    <Button size="2" variant="ghost" mt="2" style={{ alignSelf: 'flex-start' }} onClick={onToggle}>
      {expanded ? 'Réduire' : `Voir les ${hidden} autres`}
    </Button>
  );
}

ShowMoreButton.propTypes = {
  hidden: PropTypes.number.isRequired,
  expanded: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
};
