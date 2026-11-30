# VIS-03. Fondations de l'harmonisation : règle d'apparence, icône d'en-tête, menu

- Statut : faite (2026-11-30)
- Agent : principal
- Branche : chore/ui-fondations (depuis develop, ADR 0008)
- Dépend de : VIS-01, VIS-02 ; backlog ui-harmonisation P1.3, P1.4
- Périmètre d'écriture : web/eslint.config.mjs, web/eslint.design-web.mjs, web/src/components/layout/PageHeader.jsx, web/src/components/layout/Sidebar.jsx (classe du menu), web/src/styles/globals.css, docs/backlog/ui-harmonisation.md, CHANGELOG, ETAT. Exclus : correction des violations relevées, écrans P2.

## Contexte

Dernières fondations avant les écrans : mesurer les couleurs et tailles en dur, donner à
chaque en-tête l'icône de sa page, signaler que le menu latéral défile (relevé à l'écran
du 2026-11-30 : Stock et Demandes d'achat invisibles à 768 px de haut).

## Critères d'acceptation

- [x] `npx eslint "src/**/*.jsx"` signale couleurs et `fontSize` en dur en avertissement ; compte de départ noté au backlog (73 couleurs dans 26 fichiers, 92 `fontSize` dans 54 fichiers)
- [x] Préventif, Stock, Administration et l'accueil affichent l'icône de leur menu (capture `npm run ecran`, deux largeurs)
- [x] ombre en bas du menu latéral quand il déborde (capture à 1 024 × 768 et 1 440 × 900)
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié ») à jour

## Compte rendu final

Fait : plugin eslint local sans dépendance (`design-web/no-hardcoded-style`, fichiers .jsx :
littéraux et gabarits contenant `#hex`, `rgb(`, `rgba(`, propriété `fontSize`) ;
`PageHeader` lit l'icône de `usePageConfig()` si aucune n'est passée, `ClipboardList` par
défaut retiré ; menu latéral : fond en deux couches (`local` et `scroll`) qui montre une
ombre tant qu'il reste du contenu, couleur passée par variable CSS.

Vérifié à l'écran sur le dev (compte administrateur) : icônes correctes sur les quatre
pages, ombre visible à 768 et à 900 px de haut. Aucune nouvelle erreur de lint sur les
fichiers touchés.

NON VÉRIFIÉ : disparition de l'ombre une fois le bas du menu atteint (pas de défilement
dans le script de capture) ; pages sans entrée de menu (aucune icône, au lieu de
`ClipboardList`) non passées en revue une à une.

Reviewer : APPROUVÉ AVEC RÉSERVES. Traitée : clé `'fontSize'` entre guillemets désormais
signalée. Consignées au backlog : limites de la règle (noms de couleur, `hsl(`, numéros
« #1234 »), lint hors check.sh.
