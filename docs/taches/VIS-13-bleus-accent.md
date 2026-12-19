# VIS-13. Bleus de sélection, d'action et de formulaire à l'accent

- Statut : faite (2026-12-02)
- Agent : frontend-dev (sonnet), contrôle par le principal
- Branche : fix/bleus-accent (depuis develop, ADR 0008) ; worktree fix/bleus-accent-agent
- Dépend de : VIS-02 (ADR 0048), VIS-12 ; backlog ui-harmonisation 5d ; design-web 2 et 6.1
- Périmètre d'écriture : web/src (fichiers .jsx et .js qui contiennent `var(--blue-` ou un `'blue'` de sélection), suppression de web/src/components/ui/DetailPanel.jsx. Rien d'autre (la doc est tenue par le principal).

## Contexte

162 `var(--blue-*)` posés en style. Depuis l'accent bleu industriel (ADR 0048), ceux qui
marquent une sélection, une action ou un formulaire restent bleu vif à côté de l'accent.
Règle de tri validée par l'utilisateur le 2026-12-02 (cadres de formulaire à l'accent) :

| Usage du bleu                                              | Devient                     |
| ---------------------------------------------------------- | --------------------------- |
| Sélection, survol, élément actif, focus                    | `var(--accent-N)`, même N   |
| Action ou lien (texte cliquable, icône d'action)           | `var(--accent-N)`, même N   |
| Cadre de formulaire de création ou d'édition (fond, bord, icône) | `var(--accent-N)`, même N |
| État « en cours » ou « ouvert », référence interne, série de graphique, donnée | reste `blue` |

Cas ambigu : reste `blue`, et listé dans le compte rendu.

## Critères d'acceptation

- [x] chaque occurrence de `var(--blue-` et de `'blue'` hors badge d'état est classée dans le tableau du compte rendu (fichier:ligne, classe, décision)
- [x] sélection, action, lien et cadres de formulaire en `var(--accent-N)`, même nuance
- [x] codes de plan préventif en `Code` (au lieu de `Badge color="blue"`) dans `PreventivePlanDetail` et `PreventivePlansTab`
- [x] `accentColor` du formulaire d'action : accent au lieu de `'blue'`, vert du préventif gardé ; un `Badge color={accentColor}` ne reçoit jamais une valeur invalide pour Radix
- [x] `DetailPanel.jsx` supprimé (aucun import)
- [x] aucun changement de logique ni de mise en page : seules les couleurs bougent
- [x] tests front (`node --test "src/**/*.test.js"`), scripts/check.sh verts ; eslint sans erreur nouvelle sur les fichiers touchés
- [x] captures avant/après des écrans concernés, formulaires ouverts (principal)
- [x] CHANGELOG (« Non publié ») à jour (principal)

## Compte rendu final

Fait (agent, 6f84d0e) : 48 fichiers. `var(--blue-N)` → `var(--accent-N)` pour les cadres de
formulaire (17 formulaires : plan, équipement, famille, fabricant, demande d'achat…), les
sélections et survols (listes, recherche, assistant d'import CSV, filtre de dates) et les liens ;
`Text color="blue"` de titre de formulaire → `var(--accent-11)`. Codes de plan en `Code`.
`ActionTaskSection` : `accentColor` vaut `'accent'` hors préventif, `radixColor` le traduit en
`undefined` pour les props Radix. `DetailPanel.jsx` supprimé (aucun import).

Correctif du principal (952beea) : le badge « En cours » d'une tâche passait à l'accent ; c'est
un état, il reste `blue` (vert en préventif, comme avant).

Restent `blue` (design-web 2) : configs d'état, briefing, séries de graphique, statuts
d'historique, références internes, priorité « Normale », « meilleur délai » du comparateur.
Ambigus laissés en `blue`, notés au backlog (5e) : icônes de titre, jour courant du
calendrier, filtre « Actifs » des paniers.

Contrôle : diff relu (seules des couleurs, imports `Code` et suppression de `DetailPanel`) ;
captures avant/après de 8 écrans et 5 formulaires ouverts aux deux largeurs : changent les
formulaires de plan, d'équipement et de demande d'achat, les codes de plan, l'assistant et
la sélection d'Achats ; Coordination, Demandes, Interventions, Préventif et Stock identiques.
Tests 143/143, eslint sans erreur nouvelle (78 avant, 78 après, mesuré par l'agent),
check.sh vert.

NON VÉRIFIÉ à l'écran : formulaires non ouverts (fabricant, famille, fournisseur, import CSV,
formulaire d'action).
