// Entrées du menu « … » d'un utilisateur, selon les droits (une entrée par droit).
// `perms` reçoit PERM.users : passé en paramètre pour rester testable sous node --test.
export function userMenuEntries(user, can, perms) {
  return [
    can(perms.changeRole) && { key: 'role', label: 'Changer le rôle' },
    can(perms.resetPassword) && { key: 'password', label: 'Réinitialiser le mot de passe' },
    can(perms.setActive) && {
      key: 'active',
      label: user.is_active ? 'Désactiver' : 'Activer',
      danger: Boolean(user.is_active),
    },
  ].filter(Boolean);
}
