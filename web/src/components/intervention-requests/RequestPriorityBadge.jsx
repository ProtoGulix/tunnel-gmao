/**
 * Urgence d'une demande : pastille et libellé de PRIORITY_CONFIG, ceux de la fiche de la demande.
 * « Normale » est l'état par défaut : rien n'est affiché dans les listes (`withNormal` pour l'afficher).
 * @module components/intervention-requests/RequestPriorityBadge
 */
import PropTypes from 'prop-types';
import { Badge } from '@radix-ui/themes';
import { PRIORITY_CONFIG } from '@/config/interventionTypes';

export default function RequestPriorityBadge({ priorite, withNormal = false }) {
  const config = PRIORITY_CONFIG[priorite];
  if (!config || (priorite === 'normal' && !withNormal)) return null;
  return (
    <Badge color={config.color} variant={config.variant} size="1" style={{ flexShrink: 0 }}>
      {config.label}
    </Badge>
  );
}

RequestPriorityBadge.propTypes = { priorite: PropTypes.string, withNormal: PropTypes.bool };
