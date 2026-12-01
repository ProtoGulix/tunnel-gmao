/**
 * @fileoverview Ligne libellé/valeur et en-tête de carte du détail
 * @module components/purchase/request-detail/DetailRow
 */

import PropTypes from 'prop-types';
import { Box, Flex, Heading, Text } from '@radix-ui/themes';

export function DetailRow({ label, children }) {
  return (
    <Flex align="start" gap="2" py="1">
      <Text size="1" color="gray" style={{ minWidth: 90, flexShrink: 0 }}>{label}</Text>
      <Box style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{children}</Box>
    </Flex>
  );
}

DetailRow.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export function CardHeader({ icon: Icon, title, color = 'var(--gray-9)' }) {
  return (
    <Flex
      align="center" gap="2" px="3" py="2" m="-4" mb="2"
      style={{
        borderBottom: '1px solid var(--gray-4)',
        background: 'var(--gray-2)',
        borderRadius: 'var(--radius-2) var(--radius-2) 0 0',
      }}
    >
      <Icon size={14} color={color} />
      <Heading as="h3" size="2" weight="medium" color="gray">{title}</Heading>
    </Flex>
  );
}

CardHeader.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  color: PropTypes.string,
};
