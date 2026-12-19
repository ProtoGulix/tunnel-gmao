/**
 * Étapes du fil d'Ariane après « Accueil » : section puis page.
 * La section est omise quand elle porte le nom de la page (« Stock > Stock »).
 * @module components/layout/breadcrumbTrail
 */
export function breadcrumbTrail(page, sectionLabels) {
  const section = sectionLabels[page.section];
  return section && section !== page.label ? [section, page.label] : [page.label];
}
