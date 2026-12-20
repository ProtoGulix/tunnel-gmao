/**
 * Sous-composants partagés pour les onglets demandes d'achat.
 * @module components/purchase/tabs/PurchaseRequestsTabParts
 */
import { Select } from '@radix-ui/themes';
import PropTypes from 'prop-types';

// ─── Tri ──────────────────────────────────────────────────────────────────────

export const SORT_OPTIONS = [
  { value: 'age_desc', label: 'Plus ancien d’abord' },
  { value: 'age_asc', label: 'Plus récent d’abord' },
  { value: 'urgency_desc', label: 'Urgence décroissante' },
  { value: 'urgency_asc', label: 'Urgence croissante' },
];

export function SortSelect({ sort, setSort }) {
  return (
    <Select.Root value={sort} onValueChange={setSort}>
      <Select.Trigger aria-label="Trier la liste" />
      <Select.Content>
        {SORT_OPTIONS.map((o) => (
          <Select.Item key={o.value} value={o.value}>{o.label}</Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  );
}
SortSelect.propTypes = { sort: PropTypes.string.isRequired, setSort: PropTypes.func.isRequired };
