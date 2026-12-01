/**
 * Sous-composants partagés pour les onglets demandes d'achat.
 * @module components/purchase/tabs/PurchaseRequestsTabParts
 */
import { Select } from '@radix-ui/themes';
import PropTypes from 'prop-types';

// ─── Tri ──────────────────────────────────────────────────────────────────────

const URGENCY_RANK = { critical: 3, high: 2, normal: 1 };

export const SORT_OPTIONS = [
  { value: 'age_desc', label: 'Plus ancien d’abord' },
  { value: 'age_asc', label: 'Plus récent d’abord' },
  { value: 'urgency_desc', label: 'Urgence décroissante' },
  { value: 'urgency_asc', label: 'Urgence croissante' },
];

export function sortItems(items, sort) {
  const sorted = [...items];
  switch (sort) {
    case 'age_asc':
      return sorted.sort((a, b) => new Date(b.created_at ?? 0) - new Date(a.created_at ?? 0));
    case 'urgency_desc':
      return sorted.sort((a, b) => (URGENCY_RANK[b.urgency] ?? 0) - (URGENCY_RANK[a.urgency] ?? 0));
    case 'urgency_asc':
      return sorted.sort((a, b) => (URGENCY_RANK[a.urgency] ?? 0) - (URGENCY_RANK[b.urgency] ?? 0));
    case 'age_desc':
    default:
      return sorted.sort((a, b) => new Date(a.created_at ?? 0) - new Date(b.created_at ?? 0));
  }
}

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
