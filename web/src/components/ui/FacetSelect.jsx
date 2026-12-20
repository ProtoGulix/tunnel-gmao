/**
 * @fileoverview Sélecteur déroulant alimenté par des facettes : pastille de couleur et nombre
 * par choix. Toujours affiché ; grisé tant qu'aucun choix n'est chargé.
 * @module components/ui/FacetSelect
 */

import PropTypes from 'prop-types';
import { Flex, Select } from '@radix-ui/themes';

const ALL = '__all__';

/**
 * @param {Object}   props
 * @param {string}   [props.value]    - Code choisi ('' = tous)
 * @param {Function} props.onChange   - (code: string) => void, '' pour tous
 * @param {Array}    props.options    - {code, label, count?, color?}
 * @param {string}   props.allLabel   - Libellé du choix « tous »
 * @param {string}   props.ariaLabel
 * @param {boolean}  [props.allLast]  - « tous » en fin de liste
 * @param {Node}     [props.icon]     - Icône dans le déclencheur
 */
export default function FacetSelect({
  value = '', onChange, options, allLabel, ariaLabel, allLast = false, icon,
  size = '2', variant = 'surface',
}) {
  const allItem = <Select.Item key={ALL} value={ALL}>{allLabel}</Select.Item>;
  return (
    <Select.Root
      size={size}
      value={value || ALL}
      onValueChange={(v) => onChange(v === ALL ? '' : v)}
      disabled={options.length === 0}
    >
      <Select.Trigger aria-label={ariaLabel} variant={variant}>{icon}</Select.Trigger>
      <Select.Content>
        {!allLast && allItem}
        {options.map((o) => (
          <Select.Item key={o.code} value={o.code}>
            <Flex align="center" gap="2">
              {o.color && (
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: o.color, flexShrink: 0 }} />
              )}
              {o.label}{o.count != null ? ` (${o.count})` : ''}
            </Flex>
          </Select.Item>
        ))}
        {allLast && allItem}
      </Select.Content>
    </Select.Root>
  );
}

FacetSelect.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      code: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      count: PropTypes.number,
      color: PropTypes.string,
    })
  ).isRequired,
  allLabel: PropTypes.string.isRequired,
  ariaLabel: PropTypes.string.isRequired,
  allLast: PropTypes.bool,
  icon: PropTypes.node,
  size: PropTypes.string,
  variant: PropTypes.string,
};
