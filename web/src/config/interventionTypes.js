// Les types d'intervention viennent de la base (ADR 0026) : voir hooks/shared/useInterventionTypeRefs.js

export const STATUS_CONFIG = {
  ouvert: { color: 'blue', label: 'Ouvert', bg: 'var(--blue-3)' }, // Bleu = en cours
  attente_prod: {
    color: 'amber', // Orange = attente
    label: 'Attente production',
    bg: 'var(--amber-3)',
  },
  ferme: { color: 'green', label: 'Fermé', bg: 'var(--green-3)' }, // Vert = clôturé
  attente_pieces: { color: 'red', label: 'Attente pièces', bg: 'var(--red-3)' }, // Rouge = bloqué
};

export const PRIORITY_CONFIG = {
  // Normale et Faible en gris : Faible se distingue par un badge au trait (variant outline)
  urgent:    { color: 'red',    variant: 'soft',    border: 'var(--red-7)',    bg: 'var(--red-2)',    label: 'Urgent'    },
  important: { color: 'orange', variant: 'soft',    border: 'var(--orange-7)', bg: 'var(--orange-2)', label: 'Important' },
  normal:    { color: 'gray',   variant: 'soft',    border: 'var(--gray-4)',   bg: 'var(--gray-2)',   label: 'Normale'   },
  faible:    { color: 'gray',   variant: 'outline', border: 'var(--gray-4)',   bg: 'var(--gray-2)',   label: 'Faible'    },
};

/**
 * COULEURS D'ÉTAT DE L'INTERVENTION
 * Utilisé pour les boutons de statut avec états actif/hover/inactif
 * Structure: { label, activeBg, hoverBg, inactiveBg, textActive, textInactive }
 */
export const STATE_COLORS = {
  ouvert: {
    label: STATUS_CONFIG.ouvert.label,
    activeBg: 'var(--blue-9)',
    bandBg: 'var(--blue-3)',
    hoverBg: 'var(--blue-7)',
    inactiveBg: 'var(--gray-3)',
    textActive: 'white',
    textInactive: 'var(--gray-10)',
  },
  attente_pieces: {
    label: STATUS_CONFIG.attente_pieces.label,
    activeBg: 'var(--red-9)',
    bandBg: 'var(--red-3)',
    hoverBg: 'var(--red-7)',
    inactiveBg: 'var(--gray-3)',
    textActive: 'white',
    textInactive: 'var(--gray-10)',
  },
  attente_prod: {
    label: STATUS_CONFIG.attente_prod.label,
    activeBg: 'var(--amber-9)',
    bandBg: 'var(--amber-3)',
    hoverBg: 'var(--amber-7)',
    inactiveBg: 'var(--gray-3)',
    textActive: 'white',
    textInactive: 'var(--gray-10)',
  },
  ferme: {
    label: STATUS_CONFIG.ferme.label,
    activeBg: 'var(--green-9)',
    bandBg: 'var(--green-3)',
    hoverBg: 'var(--green-7)',
    inactiveBg: 'var(--gray-3)',
    textActive: 'white',
    textInactive: 'var(--gray-10)',
  },
};

/**
 * COULEURS DE PRIORITÉ
 * Utilisé pour les boutons de priorité avec états actif/hover/inactif
 * Structure: { activeBg, hoverBg, inactiveBg, textActive, textInactive }
 */
export const PRIORITY_COLORS = {
  urgent: {
    label: PRIORITY_CONFIG.urgent.label,
    activeBg: 'var(--red-9)', // Rouge bloqué
    hoverBg: 'var(--red-7)',
    inactiveBg: 'var(--gray-3)',
    textActive: 'white',
    textInactive: 'var(--gray-10)',
  },
  important: {
    label: PRIORITY_CONFIG.important.label,
    activeBg: 'var(--amber-9)', // Orange attente
    hoverBg: 'var(--amber-7)',
    inactiveBg: 'var(--gray-3)',
    textActive: 'white',
    textInactive: 'var(--gray-10)',
  },
  normal: {
    label: PRIORITY_CONFIG.normal.label,
    activeBg: 'var(--gray-11)',
    hoverBg: 'var(--gray-9)',
    inactiveBg: 'var(--gray-3)',
    textActive: 'white',
    textInactive: 'var(--gray-10)',
  },
  faible: {
    label: PRIORITY_CONFIG.faible.label,
    activeBg: 'var(--gray-9)',
    hoverBg: 'var(--gray-7)',
    inactiveBg: 'var(--gray-2)',
    textActive: 'white',
    textInactive: 'var(--gray-9)',
  },
};

/** Map priority → couleur Radix pour les Badge/dot simples */
export const PRIORITY_BADGE_COLORS = {
  urgent: 'red',
  important: 'orange',
  normal: 'gray',
  faible: 'gray',
};

export const KANBAN_COLUMNS = [
  { id: 'ouvert', title: 'Ouvert' },
  { id: 'attente_prod', title: 'Attente production' },
  { id: 'attente_pieces', title: 'Attente pièces' },
];

// Note: Les couleurs des catégories d'actions proviennent maintenant du backend
// via le champ category.color dans action_subcategory

export const AUDIT_DECISION_LABELS = {
  status_actual_changed: 'Statut modifié',
  priority_changed:      'Priorité modifiée',
  assigned_to_changed:   'Affectation modifiée',
  due_date_changed:      'Échéance modifiée',
  sort_order_changed:    'Ordre modifié',
  created:               'Créé',
  deleted:               'Supprimé',
  status_changed:        'Statut modifié',
  task_reopened:         'Tâche remise à faire',
};
