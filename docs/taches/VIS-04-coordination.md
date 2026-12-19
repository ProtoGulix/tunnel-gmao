# VIS-04. Coordination : découpage et mise au cadre design-web

- Statut : faite (2026-11-30)
- Agent : frontend-dev (découpage et mise au cadre), principal (contrôle à l'écran, guide)
- Branche : refactor/coordination-ui (depuis develop, ADR 0008) ; worktree de l'agent : branche refactor/coordination-ui-vis04
- Dépend de : VIS-01 à VIS-03 ; backlog ui-harmonisation P2.6 ; docs/guides/design-web.md
- Périmètre d'écriture : web/src/pages/coordination/ (nouveaux fichiers permis dans ce dossier). Exclus : tout autre fichier de web/src (composants partagés, hooks, API), backend/, mobile/, docs/ (le principal s'en charge), toute dépendance.

## Contexte

`web/src/pages/coordination/CoordinationPage.jsx` fait 835 lignes, 52 `style={{ }}`, 7
avertissements de la règle `design-web/no-hardcoded-style`. Relevé à l'écran du 2026-11-30
(1440 et 1024 px, équipement sélectionné) :

- en-tête : « Nouvelle inter » petit et bleu vif (`color="blue"`), « Auj. » abrégé,
  navigation de semaine en petits boutons ;
- planning : jour courant en bleu vif ;
- liste : noms d'équipement en italique, « 352 équipement » sans pluriel, compteurs
  « N iv » (orange) et « N DI » (rouge) ;
- détail : titres d'intervention en italique, « Ajouter une tâche… » en italique, badges de
  priorité en contour ;
- état vide : « Sélectionne un équipement » (tutoiement).

## Consigne

Deux commits, dans l'ordre :

1. `refactor(web): découper la page Coordination` : déplacement seul, sans aucun changement
   de rendu ni de comportement. Sous-composants (TaskRow, TaskDayColumn, WeekPlanning,
   EquipementLine, InlineIvStatus, InlineIvPriority, InterventionTasksBlock, DIRow) et
   fonctions de semaine dans des fichiers de `pages/coordination/`, un par composant,
   200 lignes au plus (règle `max-lines` d'eslint, conventions-web).
2. `feat(web): Coordination au cadre design-web` :
   - en-tête : une seule action principale « Nouvelle intervention »,
     `Button size="2" variant="solid"` sans prop `color` (accent) ; semaine précédente,
     « Aujourd'hui », semaine suivante en `variant="soft" color="gray"` taille 2, icônes
     seules en `IconButton` avec `aria-label` et `Tooltip` ;
   - planning : jour courant à l'accent (`var(--accent-*)` ou sans `color`) ;
   - liste : plus d'italique ; code en `Code size="1"` (ou `EntityCodeLink` s'il convient),
     nom en `Text size="2"` tronqué avec `…` et `title` ; pluriel correct du nombre
     d'équipements ;
   - compteurs : icône Lucide et nombre, libellé entier en `title` (« 6 interventions
     ouvertes », « 14 demandes à qualifier », singulier et pluriel) ; interventions en
     gris (icône `Wrench`), demandes en ambre (icône `ClipboardList`), affichées seulement
     si non nulles ; même règle pour le compteur de l'onglet « Interventions » du détail ;
   - détail : plus d'italique (titres, ajout de tâche) ; badges en `variant="soft"`
     (design-web 2) ;
   - état vide : `EmptyState` existant, « Sélectionnez un équipement » ;
   - `style={{ }}` : plus de couleur, de `fontSize`, de marge ni de padding en dur (props
     Radix) ; la mise en page (grille, largeur, débordement) reste permise.
   Logique, appels API, données affichées et libellés métier inchangés.

## Critères d'acceptation

- [x] aucun fichier de `pages/coordination/` au-delà de 200 lignes
- [x] `npx eslint src/pages/coordination` (dans web/) : aucune erreur, aucun avertissement `design-web/no-hardcoded-style`
- [x] premier commit sans changement de rendu (`git diff -w` du second commit seul porte le visuel)
- [x] capture `npm run ecran -- /coordination` et `--clic "Bis vis"`, deux largeurs, conforme à design-web (contrôle du principal)
- [x] guide `docs/site/responsable/coordination.md` aligné (principal)
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié ») à jour (principal)

## Compte rendu final

frontend-dev (worktree refactor/coordination-ui-vis04) : commit 1 découpage en 20 fichiers
(115 lignes au plus, hooks de données et panneaux ajoutés pour tenir `max-lines` et
`complexity`), commit 2 mise au cadre, plus « Créer l'intervention » (complément demandé en
cours). eslint du dossier : 0 erreur (5 avant), 0 avertissement d'apparence (7 avant),
132 `react/prop-types` restants ; build et check.sh verts.

Contrôle du principal :
- périmètre : 20 fichiers, tous dans `pages/coordination/` ;
- commit 1 sans changement de rendu : captures avant et après identiques au pixel
  (1440 et 1024, équipement sélectionné) ;
- captures du commit 2 : trois défauts corrigés par le principal : détail qui débordait
  (grille sans `minmax(0, …)`, déjà le cas à 1024 avant), marge perdue sur « Aucune tâche
  ouverte » (`Text` ignore le padding), état vide en grande carte remplacé par celui de
  `MasterDetailLayout` ; défaut de désélection préexistant corrigé (identifiant comparé à
  un booléen) ;
- guide : coordination.md et demandes.md alignés.

Reste au backlog : italique de `GhostCreateRow`, `GroupCard` (composants partagés), noms
d'équipement « 0 » (donnée). NON VÉRIFIÉ : clics d'écriture (statut, priorité, tâches),
infobulles des boutons d'en-tête, onglet Demandes.

Reviewer : APPROUVÉ AVEC RÉSERVES (découpage confirmé pur à la lecture). Traitées : libellé
des compteurs lu par les lecteurs d'écran (texte masqué, icône et nombre en aria-hidden),
indentation des onglets, ligne du backlog reformulée. Acceptée : captures du guide à
reprendre à la prochaine version.
