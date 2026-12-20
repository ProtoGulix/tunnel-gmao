/**
 * @fileoverview Contrôles du panneau gauche : affichage Arbre/À plat, tri, filtre de classe
 * @module components/equipements/EquipementListFilters
 */

import PropTypes from 'prop-types';
import { Flex, Select, SegmentedControl } from '@radix-ui/themes';
import { Layers } from 'lucide-react';
import FacetSelect from '@/components/ui/FacetSelect';

export default function EquipementListFilters({
  mode, onModeChange, treeDisabled,
  sort, onSortChange,
  classFilter, onClassChange, classOptions,
}) {
  return (
    <Flex align="center" gap="2" wrap="wrap" style={{ flex: 1 }}>
      <SegmentedControl.Root size="1" value={mode} onValueChange={onModeChange} aria-label="Affichage">
        <SegmentedControl.Item value="tree" disabled={treeDisabled}>Arbre</SegmentedControl.Item>
        <SegmentedControl.Item value="flat">À plat</SegmentedControl.Item>
      </SegmentedControl.Root>
      <Select.Root value={sort} onValueChange={onSortChange} size="1">
        <Select.Trigger variant="soft" aria-label="Tri" />
        <Select.Content>
          <Select.Item value="health">Tri : Santé</Select.Item>
          <Select.Item value="code">Tri : Code</Select.Item>
        </Select.Content>
      </Select.Root>
      <FacetSelect
        value={classFilter}
        onChange={onClassChange}
        options={classOptions.map((f) => ({ code: f.code, label: f.label ?? f.code, count: f.count }))}
        allLabel="Toutes les classes"
        ariaLabel="Classe"
        size="1"
        variant="soft"
        icon={<Layers size={12} style={{ marginRight: 4 }} />}
      />
    </Flex>
  );
}

EquipementListFilters.propTypes = {
  mode: PropTypes.oneOf(['tree', 'flat']).isRequired,
  onModeChange: PropTypes.func.isRequired,
  treeDisabled: PropTypes.bool,
  sort: PropTypes.string.isRequired,
  onSortChange: PropTypes.func.isRequired,
  classFilter: PropTypes.string,
  onClassChange: PropTypes.func.isRequired,
  classOptions: PropTypes.array.isRequired,
};
