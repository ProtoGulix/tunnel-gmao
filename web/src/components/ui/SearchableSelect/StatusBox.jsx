import PropTypes from 'prop-types';
import { Box } from '@radix-ui/themes';
import { EmptyState, SuggestionsList, SpecialRequestOption, CreateNewSupplierOption } from './StatusBoxStates';

/**
 * Boîte de statut qui affiche l'état actuel de la sélection
 */
export default function StatusBox({
  search,
  selectedItem,
  suggestions,
  renderItem,
  renderSelected,
  getDisplayText,
  onSelectItem,
  allowSpecialRequest = true,
  allowCreateNew = false,
  showEmptyState = true,
  activeIndex = -1,
  listboxId,
  getOptionId,
}) {
  // Ne rien afficher si un item est sélectionné
  if (selectedItem) {
    return null;
  }

  const hasResults = suggestions.length > 0;
  const hasSearch = search.trim().length > 0;

  if (!hasSearch && !showEmptyState) {
    return null;
  }

  // Détermine le style de la bordure selon l'état
  const getBorderStyle = () => {
    if (hasSearch && !hasResults) return '2px solid var(--orange-7)';
    if (hasSearch) return '2px solid var(--accent-7)';
    return '1px dashed var(--gray-6)';
  };

  const getBackgroundStyle = () => {
    if (hasSearch && !hasResults) return 'var(--orange-2)';
    if (hasSearch) return 'var(--accent-2)';
    return 'var(--gray-2)';
  };

  return (
    <Box
      id={listboxId}
      role={hasResults ? 'listbox' : undefined}
      mt="2"
      style={{
        border: getBorderStyle(),
        background: getBackgroundStyle(),
        borderRadius: '8px',
        overflowY: 'auto',
        position: 'relative',
        zIndex: 1
      }}>
      {!hasSearch ? (
        <EmptyState />
      ) : hasResults ? (
        <SuggestionsList
          suggestions={suggestions}
          renderItem={renderItem}
          getDisplayText={getDisplayText}
          onSelect={onSelectItem}
          search={search}
          showSpecialRequest={allowSpecialRequest && !allowCreateNew}
          showCreateNew={allowCreateNew}
          onCreateNew={allowCreateNew ? onSelectItem : undefined}
          activeIndex={activeIndex}
          getOptionId={getOptionId}
        />
      ) : allowCreateNew ? (
        <CreateNewSupplierOption search={search} onSelect={onSelectItem} />
      ) : allowSpecialRequest ? (
        <SpecialRequestOption search={search} onSelect={onSelectItem} />
      ) : (
        <EmptyState />
      )}
    </Box>
  );
}

StatusBox.propTypes = {
  search: PropTypes.string.isRequired,
  selectedItem: PropTypes.object,
  suggestions: PropTypes.array.isRequired,
  renderItem: PropTypes.func,
  renderSelected: PropTypes.func,
  getDisplayText: PropTypes.func.isRequired,
  onSelectItem: PropTypes.func.isRequired,
  allowSpecialRequest: PropTypes.bool,
  allowCreateNew: PropTypes.bool,
  showEmptyState: PropTypes.bool,
  activeIndex: PropTypes.number,
  listboxId: PropTypes.string,
  getOptionId: PropTypes.func,
};
