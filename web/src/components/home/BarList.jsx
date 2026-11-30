/**
 * @fileoverview Lignes à barre du bilan (tranches d'âge, sites, équipements), cliquables si `onSelect` :
 * libellé, nombre et note, puis barre fine proportionnelle au plus grand compte. Une ligne peut être
 * en alerte (`alertKey`), une note en couleur (`noteColor`).
 * @module components/home/BarList
 */
import PropTypes from 'prop-types';
import { Flex, Text } from '@radix-ui/themes';

const ELLIPSIS = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

export default function BarList({ items, activeKey, alertKey, onSelect }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <Flex direction="column" gap="2">
      {items.map((item) => {
        const alert = item.key === alertKey;
        const content = (
          <>
            <Flex justify="between" gap="2">
              <Text size="2" color={alert ? 'red' : undefined} weight={alert ? 'bold' : undefined} style={ELLIPSIS}>{item.label}</Text>
              <Text size="2" style={{ whiteSpace: 'nowrap' }}>
                <Text weight="bold" color={alert ? 'red' : undefined}>{item.count}</Text>
                {item.note && <Text size="1" color={item.noteColor ?? 'gray'}> · {item.note}</Text>}
              </Text>
            </Flex>
            <div style={{ height: 6, borderRadius: 3, background: 'var(--gray-a4)', marginTop: 4 }}>
              <div style={{ height: '100%', width: `${(item.count / max) * 100}%`, minWidth: 6, borderRadius: 3, background: alert ? 'var(--red-9)' : 'var(--accent-9)' }} />
            </div>
          </>
        );
        const style = { display: 'block', borderRadius: 'var(--radius-2)', padding: '4px 6px', background: 'transparent' };
        if (!onSelect) return <div key={item.key} title={item.title} style={style}>{content}</div>;
        return (
          <button
            key={item.key} type="button" title={item.title} onClick={() => onSelect(item.key)}
            style={{ all: 'unset', cursor: 'pointer', ...style, ...(item.key === activeKey && { background: 'var(--accent-a4)' }) }}
          >
            {content}
          </button>
        );
      })}
    </Flex>
  );
}

BarList.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired, label: PropTypes.string.isRequired,
    count: PropTypes.number.isRequired, note: PropTypes.string, noteColor: PropTypes.string,
    title: PropTypes.string,
  })).isRequired,
  activeKey: PropTypes.string,
  alertKey: PropTypes.string,
  onSelect: PropTypes.func,
};
