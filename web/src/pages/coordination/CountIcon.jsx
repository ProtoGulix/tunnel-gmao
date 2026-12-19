import { Flex, Text, VisuallyHidden } from '@radix-ui/themes';

// Icône et nombre ; le libellé entier est en title (design-web 7).
export default function CountIcon({ icon: Icon, count, label, color = 'gray', ...rest }) {
  return (
    <Flex align="center" gap="1" title={label} {...rest} style={{ flexShrink: 0 }}>
      <Icon size={13} color={`var(--${color}-11)`} aria-hidden="true" />
      <Text size="1" color={color} aria-hidden="true">{count}</Text>
      {/* Le title n'est pas toujours lu par les lecteurs d'écran. */}
      <VisuallyHidden>{label}</VisuallyHidden>
    </Flex>
  );
}
