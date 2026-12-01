/**
 * @fileoverview Tableau des utilisateurs admin
 * @module components/admin/AdminUsersTable
 */

import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { Badge, Button, Flex, Text, Select } from '@radix-ui/themes';
import { Plus, Users } from 'lucide-react';
import DataTable from '@/components/ui/DataTable';
import { ROLE_COLORS } from '@/config/adminConfig';
import { usePermissions } from '@/auth/usePermissions';
import { PERM } from '@/auth/permissionCodes';
import { toRoleOptions } from '@/components/admin/roleOptions';
import UserRowActions from '@/components/admin/UserRowActions';

const ACTIVE_OPTIONS = [
  { value: '__all__', label: 'Tous' },
  { value: 'active', label: 'Actifs' },
  { value: 'inactive', label: 'Inactifs' },
];

export default function AdminUsersTable({
  users,
  loading,
  search,
  onSearchChange,
  filterActive,
  onFilterActiveChange,
  filterRole,
  onFilterRoleChange,
  pagination,
  onCreateClick,
  onEditClick,
  onChangeRoleClick,
  onToggleActiveClick,
  onResetPasswordClick,
  roles,
}) {
  const { can } = usePermissions();
  const columns = useMemo(() => [
    {
      key: 'initials',
      header: 'Initiales',
      width: 90,
      render: (u) => (
        <Badge variant="soft" color="blue" style={{ fontFamily: 'monospace' }}>
          {u.initial}
        </Badge>
      ),
    },
    {
      key: 'name',
      header: 'Prénom Nom',
      render: (u) => (
        <Text weight="medium">{u.first_name} {u.last_name}</Text>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (u) => <Text size="2" color="gray">{u.email}</Text>,
    },
    {
      key: 'role',
      header: 'Rôle',
      width: 110,
      render: (u) => {
          const roleUpper = u.role_code?.toUpperCase();
          return (
            <Badge variant="soft" color={ROLE_COLORS[roleUpper] ?? 'gray'}>
              {roleUpper || '?'}
            </Badge>
          );
        },
    },
    {
      key: 'status',
      header: 'Statut',
      width: 90,
      render: (u) => (
        <Badge variant="soft" color={u.is_active ? 'green' : 'red'}>
          {u.is_active ? 'Actif' : 'Inactif'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'end',
      width: 90,
      render: (u) => (
        <UserRowActions
          user={u}
          can={can}
          onEdit={onEditClick}
          onChangeRole={onChangeRoleClick}
          onToggleActive={onToggleActiveClick}
          onResetPassword={onResetPasswordClick}
        />
      ),
    },
  ], [onEditClick, onChangeRoleClick, onToggleActiveClick, onResetPasswordClick, can]);

  return (
    <DataTable
      headerProps={{
        icon: Users,
        title: 'Utilisateurs',
        count: pagination?.total,
        searchValue: search,
        onSearchChange,
        showSearchInput: true,
        actions: (
          <Flex gap="2" align="center">
            <Select.Root value={filterActive || '__all__'} onValueChange={(v) => onFilterActiveChange(v === '__all__' ? '' : v)} size="2">
              <Select.Trigger placeholder="Statut" />
              <Select.Content>
                {ACTIVE_OPTIONS.map((o) => (
                  <Select.Item key={o.value} value={o.value}>{o.label}</Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
            <Select.Root value={filterRole || '__all__'} onValueChange={(v) => onFilterRoleChange(v === '__all__' ? '' : v)} size="2">
              <Select.Trigger placeholder="Rôle" />
              <Select.Content>
                {[{ value: '__all__', label: 'Tous les rôles' }, ...toRoleOptions(roles)].map((o) => (
                  <Select.Item key={o.value} value={o.value}>{o.label}</Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
            {can(PERM.users.create) && (
              <Button size="2" onClick={onCreateClick}>
                <Plus size={14} /> Nouvel utilisateur
              </Button>
            )}
          </Flex>
        ),
      }}
      columns={columns}
      data={users}
      loading={loading}
      emptyState={{
        icon: Users,
        title: 'Aucun utilisateur',
        description: 'Créez un utilisateur pour commencer.',
      }}
      pagination={
        pagination
          ? {
              currentPage: pagination.page,
              total: pagination.total,
              pageSize: pagination.pageSize,
              totalPages: pagination.totalPages,
              onPageChange: pagination.goToPage,
            }
          : undefined
      }
    />
  );
}

AdminUsersTable.propTypes = {
  users: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  search: PropTypes.string,
  onSearchChange: PropTypes.func.isRequired,
  filterActive: PropTypes.string,
  onFilterActiveChange: PropTypes.func.isRequired,
  filterRole: PropTypes.string,
  onFilterRoleChange: PropTypes.func.isRequired,
  roles: PropTypes.array,
  pagination: PropTypes.object,
  onCreateClick: PropTypes.func.isRequired,
  onEditClick: PropTypes.func.isRequired,
  onChangeRoleClick: PropTypes.func.isRequired,
  onToggleActiveClick: PropTypes.func.isRequired,
  onResetPasswordClick: PropTypes.func.isRequired,
};
