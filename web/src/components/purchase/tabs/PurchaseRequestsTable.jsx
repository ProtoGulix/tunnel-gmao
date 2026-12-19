/**
 * Tableau des demandes d'achat (vue liste). Sous une largeur de panneau insuffisante,
 * Demandeur puis Urgence disparaissent ; Référence et Statut restent toujours.
 * @module components/purchase/tabs/PurchaseRequestsTable
 */
import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowDown, ArrowUp } from 'lucide-react';
import { Badge, Box, Checkbox, Flex, Table, Text } from '@radix-ui/themes';
import PropTypes from 'prop-types';
import { PURCHASE_URGENCY } from '@/config/purchaseConfig';
import HexBadge from '@/components/ui/HexBadge';

// Largeur du panneau de liste (px) sous laquelle une colonne secondaire disparaît.
const HIDE_REQUESTER_BELOW = 820;
const HIDE_CREATED_BELOW = 700;
const HIDE_URGENCY_BELOW = 560;
// Place laissée aux colonnes fixes (case, référence, quantité, statut) ; la désignation prend le reste.
const FIXED_COLUMNS_WIDTH = 330;

function useElementWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(Infinity);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

function SortableHeader({ label, sortKey, sort, setSort, ...props }) {
  const isAsc = sort === `${sortKey}_asc`;
  const isDesc = sort === `${sortKey}_desc`;
  const nextSort = isDesc ? `${sortKey}_asc` : `${sortKey}_desc`;
  return (
    <Table.ColumnHeaderCell {...props}>
      <Flex
        align="center" gap="1"
        role="button" tabIndex={0}
        aria-label={`Trier par ${label}`}
        style={{ cursor: 'pointer', userSelect: 'none' }}
        onClick={() => setSort(nextSort)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSort(nextSort); } }}
      >
        {label}
        {(isAsc || isDesc) && (isAsc ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
      </Flex>
    </Table.ColumnHeaderCell>
  );
}
SortableHeader.propTypes = {
  label: PropTypes.string.isRequired,
  sortKey: PropTypes.string.isRequired,
  sort: PropTypes.string.isRequired,
  setSort: PropTypes.func.isRequired,
};

function RowCheckboxCell({ item, isChecked, onToggleCheck }) {
  return (
    <Table.Cell onClick={(e) => e.stopPropagation()}>
      <Checkbox
        checked={isChecked}
        onCheckedChange={() => onToggleCheck(item.id)}
        aria-label={`Sélectionner ${item.code || item.item_label}`}
      />
    </Table.Cell>
  );
}
RowCheckboxCell.propTypes = {
  item: PropTypes.object.isRequired,
  isChecked: PropTypes.bool,
  onToggleCheck: PropTypes.func.isRequired,
};

function RowReferenceCell({ item }) {
  return (
    <Table.Cell>
      <Flex align="center" gap="1">
        {item.urgent && <AlertTriangle size={12} color="var(--red-9)" />}
        <Text size="2" weight="bold" wrap="nowrap">{item.code || '—'}</Text>
      </Flex>
    </Table.Cell>
  );
}
RowReferenceCell.propTypes = { item: PropTypes.object.isRequired };

// Cellule de texte tronquée par « … », texte complet au survol.
function TruncatedCell({ text, maxWidth, size = '1', color }) {
  return (
    <Table.Cell style={{ maxWidth, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
      <Text size={size} color={color} title={text ?? undefined}>{text ?? '—'}</Text>
    </Table.Cell>
  );
}
TruncatedCell.propTypes = {
  text: PropTypes.string,
  maxWidth: PropTypes.number.isRequired,
  size: PropTypes.string,
  color: PropTypes.string,
};

function StatusCell({ status }) {
  return <Table.Cell>{status?.label && <HexBadge color={status.color} label={status.label} />}</Table.Cell>;
}
StatusCell.propTypes = { status: PropTypes.object };

function formatRowDate(createdAt) {
  return createdAt
    ? new Date(createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    : null;
}

function PurchaseRequestTableRow({ item, isSelected, isChecked, onClick, onToggleCheck, showUrgency, showRequester, showCreated, labelWidth }) {
  const urgency = PURCHASE_URGENCY[item.urgency] ?? { label: 'Normal', color: 'gray' };

  return (
    <Table.Row
      role="button"
      tabIndex={0}
      aria-selected={isSelected}
      onClick={() => onClick(item)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(item); } }}
      style={{
        cursor: 'pointer',
        background: isSelected ? 'var(--accent-3)' : undefined,
        boxShadow: isSelected ? 'inset 3px 0 0 var(--accent-9)' : undefined,
      }}
    >
      <RowCheckboxCell item={item} isChecked={isChecked} onToggleCheck={onToggleCheck} />
      <RowReferenceCell item={item} />
      <TruncatedCell text={item.item_label} maxWidth={labelWidth} size="2" />
      <Table.Cell>
        <Text size="1" color="gray" wrap="nowrap">{item.quantity}&nbsp;{item.unit || 'pcs'}</Text>
      </Table.Cell>
      {showUrgency && <Table.Cell><Badge color={urgency.color} variant="soft" size="1">{urgency.label}</Badge></Table.Cell>}
      <StatusCell status={item.derived_status} />
      {showRequester && <TruncatedCell text={item.requested_by || item.requester_name} maxWidth={140} color="gray" />}
      {showCreated && <Table.Cell><Text size="1" color="gray" wrap="nowrap">{formatRowDate(item.created_at) ?? '—'}</Text></Table.Cell>}
    </Table.Row>
  );
}
PurchaseRequestTableRow.propTypes = {
  item: PropTypes.object.isRequired,
  isSelected: PropTypes.bool,
  isChecked: PropTypes.bool,
  onClick: PropTypes.func.isRequired,
  onToggleCheck: PropTypes.func.isRequired,
  showUrgency: PropTypes.bool.isRequired,
  showRequester: PropTypes.bool.isRequired,
  showCreated: PropTypes.bool.isRequired,
  labelWidth: PropTypes.number.isRequired,
};

export function PurchaseRequestsTable({
  items, selectedId, onSelect,
  checkedIds, onToggleCheck, onToggleCheckAll,
  sort, setSort,
}) {
  const [ref, width] = useElementWidth();
  const showRequester = width >= HIDE_REQUESTER_BELOW;
  const showUrgency = width >= HIDE_URGENCY_BELOW;
  const showCreated = width >= HIDE_CREATED_BELOW;
  const labelWidth = Math.max(120, Math.min(240, width - FIXED_COLUMNS_WIDTH));
  const allChecked = items.length > 0 && items.every((item) => checkedIds.has(item.id));
  const someChecked = items.some((item) => checkedIds.has(item.id));

  return (
    <Box ref={ref} style={{ width: '100%', minWidth: 0, overflowX: 'auto' }}>
      <Table.Root size="1" variant="surface">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell>
              <Checkbox
                checked={allChecked ? true : (someChecked ? 'indeterminate' : false)}
                onCheckedChange={() => onToggleCheckAll(items)}
                aria-label="Sélectionner toutes les demandes visibles"
              />
            </Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Référence</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Désignation</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Qté</Table.ColumnHeaderCell>
            {showUrgency && <SortableHeader label="Urgence" sortKey="urgency" sort={sort} setSort={setSort} />}
            <Table.ColumnHeaderCell>Statut</Table.ColumnHeaderCell>
            {showRequester && <Table.ColumnHeaderCell>Demandeur</Table.ColumnHeaderCell>}
            {showCreated && <SortableHeader label="Créée le" sortKey="age" sort={sort} setSort={setSort} />}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {items.map((item) => (
            <PurchaseRequestTableRow
              key={item.id}
              item={item}
              isSelected={item.id === selectedId}
              isChecked={checkedIds.has(item.id)}
              onClick={onSelect}
              onToggleCheck={onToggleCheck}
              showUrgency={showUrgency}
              showRequester={showRequester}
              showCreated={showCreated}
              labelWidth={labelWidth}
            />
          ))}
        </Table.Body>
      </Table.Root>
    </Box>
  );
}
PurchaseRequestsTable.propTypes = {
  items: PropTypes.array.isRequired,
  selectedId: PropTypes.string,
  onSelect: PropTypes.func.isRequired,
  checkedIds: PropTypes.instanceOf(Set).isRequired,
  onToggleCheck: PropTypes.func.isRequired,
  onToggleCheckAll: PropTypes.func.isRequired,
  sort: PropTypes.string.isRequired,
  setSort: PropTypes.func.isRequired,
};
