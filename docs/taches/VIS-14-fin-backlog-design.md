# VIS-14. Fin du backlog design : marges, priorité « Normale », bleus ambigus

- Statut : faite (2026-12-19)
- Agent : principal, sans délégation (petites corrections)
- Branche : claude/project-thread-ijwc5f (depuis develop)
- Dépend de : VIS-13 ; backlog ui-harmonisation (P1, 5e) ; design-web 2
- Périmètre d'écriture : web/src (couleurs et marge seulement), docs/backlog/ui-harmonisation.md, CHANGELOG, ETAT, cette fiche.

## Critères d'acceptation

- [x] Administration à 1 024 px : contenu des onglets décollé du menu latéral, aligné sur l'en-tête
- [x] priorité « Normale » en gris dans tout le front web (décision de l'utilisateur du 2026-12-19)
- [x] chaque bleu de la liste 5e tranché : gris, accent ou bleu gardé, motif ci-dessous
- [x] scripts/check.sh vert ; eslint sans erreur nouvelle sur les fichiers touchés
- [x] captures avant/après de l'Administration à 1 024 px

## Compte rendu final

Marge : les pages en `Container size="4"` sans marge (Administration, plans et occurrences
préventifs, Bilan, accueil acheteur) reçoivent `px="5"` (24 px, celle de `PageHeader`).

Priorité « Normale » : `gray` dans `PRIORITY_CONFIG`, `PRIORITY_BADGE_COLORS`,
`PRIORITY_BADGES`, le choix de priorité du formulaire et le bouton actif (`PRIORITY_COLORS`).
Seules « Urgent » et « Important » restent colorées. Pour ne pas confondre « Normale » et
« Faible » (remarque de l'utilisateur à la relecture) : « Faible » en badge au trait (`variant`
dans `PRIORITY_CONFIG`), repère de ligne en gris clair, bouton actif « Normale » plus foncé. Mobile non touché (accent `#1F3A5F`,
hors périmètre).

Bleus 5e :

| Élément | Décision |
| ------- | -------- |
| Icônes de titre (`TaskSearchColumn`, `DayContextLeftColumn`, `SupplierOrderHeader`, `DetailHeader` et `DaInfoCard` des achats, `SupplierOrderComparatorTab`, `ComparatorTableHeader`, `DispatchBanner`, `PurchaseRequestSessionRow`, `OccurrencesSummary`, `CloseInterventionOverlay`) | gris (`--gray-9`, défaut de `CardHeader`) : décor |
| Icônes de KPI de `SummaryTab` | gris |
| Nom du fournisseur en tête du comparateur, date du prochain préventif | texte par défaut : donnée, pas un état |
| Quantité d'un article (`PurchaseRequestSessionRow`), compteur d'onglet du détail d'intervention | badge gris : compteur |
| Jour courant de `WeekCalendar` | accent : repère de navigation |
| Filtre « Actifs » des paniers | reste `blue` : regroupe les paniers ouverts (état) |
| Code d'intervention de `TaskSearchColumn` | reste `blue` : référence interne |

NON VÉRIFIÉ à l'écran : couleurs des badges de priorité et des icônes (vérifiées dans le code ;
captures de l'Administration, du Bilan et des Interventions seulement).
