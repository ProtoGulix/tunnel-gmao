// Répartition des propriétés de la fiche équipement (design-web 6.5).

/** Texte absent ou fait d'espaces. */
export const isBlank = (v) => v == null || (typeof v === 'string' && v.trim() === '');

/**
 * Remplis à afficher ; vides proposés par « Compléter la fiche » seulement à qui peut modifier.
 * @param {Array<{empty: boolean}>} fields - dans l'ordre d'affichage
 */
export function splitFields(fields, editable) {
  return {
    filled: fields.filter((f) => !f.empty),
    empty: editable ? fields.filter((f) => f.empty) : [],
  };
}
