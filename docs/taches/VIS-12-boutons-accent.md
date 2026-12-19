# VIS-12. Boutons à l'accent (P1.5)

- Statut : faite (2026-12-02)
- Agent : principal (modification mécanique par script)
- Branche : fix/boutons-accent (depuis develop, ADR 0008)
- Dépend de : VIS-02 (accent, ADR 0048) ; backlog ui-harmonisation P1.5 ; design-web 2 et 5
- Périmètre d'écriture : `color` des `Button`, `IconButton`, `Select.Trigger` et de la pagination dans web/src (56 fichiers .jsx), docs/backlog/ui-harmonisation.md, CHANGELOG, ETAT.

## Contexte

Une soixantaine de contrôles portaient `color="blue"` en dur et restaient bleu vif à côté de
l'accent bleu industriel. Design-web 2 : l'action, la sélection et le lien sont à l'accent ;
`blue` dit « en cours, ouvert ».

## Critères d'acceptation

- [x] plus aucun `blue` sur `Button`, `IconButton`, `Select.Trigger` (recherche), hors `DetailPanel` mort
- [x] variants inchangés ; un `'blue'` conditionnel devient `undefined` (accent)
- [x] captures avant/après (8 écrans, deux largeurs) : seuls ces contrôles changent
- [x] tests front et scripts/check.sh verts ; eslint sans erreur nouvelle
- [x] CHANGELOG (« Non publié ») à jour

## Compte rendu final

Fait : script ciblé sur la balise ouvrante de chaque occurrence ; 56 fichiers. Captures
comparées au pixel hors menu latéral : changements seulement sur Achats (filtre de statut),
Bilan (période), Administration (page courante) et Plans préventifs (« Nouveau plan », actions
de ligne) ; Accueil direction, Interventions, Préventif et Stock identiques (pas de bouton
bleu visible sans clic).

Hors lot, noté au backlog (5d) : `var(--blue-*)` de sélection ou d'action, `accentColor` du
formulaire d'action, codes de plan en badge bleu, `DetailPanel` inutilisé.

NON VÉRIFIÉ : formulaires et fenêtres qui ne s'ouvrent qu'au clic ou à l'écriture (rendu
déduit du code : prop retirée, accent par défaut de Radix).
