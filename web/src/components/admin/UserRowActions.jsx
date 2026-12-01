import PropTypes from 'prop-types';
import { DropdownMenu, Flex, IconButton, Tooltip } from '@radix-ui/themes';
import { KeyRound, MoreHorizontal, Pencil, Power, Shield } from 'lucide-react';
import { PERM } from '@/auth/permissionCodes';
import { userMenuEntries } from './userRowActions';

// Une action visible (Modifier), les autres dans un menu (design-web 5.5).
export default function UserRowActions({ user, can, onEdit, onChangeRole, onToggleActive, onResetPassword }) {
  const handlers = { role: onChangeRole, password: onResetPassword, active: onToggleActive };
  const icons = { role: Shield, password: KeyRound, active: Power };
  const menuItems = userMenuEntries(user, can, PERM.users).map(({ key, label, danger }) => {
    const Icon = icons[key];
    return (
      <DropdownMenu.Item key={key} color={danger ? 'red' : undefined} onSelect={() => handlers[key](user)}>
        <Icon size={14} /> {label}
      </DropdownMenu.Item>
    );
  });

  return (
    <Flex gap="1" justify="end">
      {can(PERM.users.update) && (
        <Tooltip content="Modifier">
          <IconButton size="1" variant="soft" color="gray" aria-label="Modifier" onClick={() => onEdit(user)}>
            <Pencil size={14} />
          </IconButton>
        </Tooltip>
      )}
      {menuItems.length > 0 && (
        <DropdownMenu.Root>
          <Tooltip content="Autres actions">
            <DropdownMenu.Trigger>
              <IconButton size="1" variant="soft" color="gray" aria-label="Autres actions">
                <MoreHorizontal size={14} />
              </IconButton>
            </DropdownMenu.Trigger>
          </Tooltip>
          <DropdownMenu.Content size="1">{menuItems}</DropdownMenu.Content>
        </DropdownMenu.Root>
      )}
    </Flex>
  );
}
UserRowActions.propTypes = {
  user: PropTypes.object.isRequired,
  can: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onChangeRole: PropTypes.func.isRequired,
  onToggleActive: PropTypes.func.isRequired,
  onResetPassword: PropTypes.func.isRequired,
};
