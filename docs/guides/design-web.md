# Cadre visuel du front web

Règles d'apparence du front web, à lire avant tout travail d'écran. Elles complètent
conventions-web.md (structure du code) et priment sur lui pour tout ce qui se voit.
Page de référence : **Interventions** (liste à gauche, détail à droite). En cas de doute,
imiter ce qu'elle fait.

## 1. Une seule source : le thème Radix

Le thème est défini une fois dans `app/AppTheme.jsx` : accent bleu industriel `#1F3A5F`
(gamme `iris` redéfinie dans `styles/accent.css`, ADR 0048), gris `slate`, rayon
`medium`, échelle `95%`. Tout le reste en découle.

1. Couleurs : la prop `color` des composants Radix, ou `var(--<couleur>-<1..12>)`,
   `var(--accent-*)`, `var(--gray-*)`. Jamais de `#hex`, de `rgb()` ni de `rgba()` dans un
   composant.
2. Tailles de texte : la prop `size` de `Text` et `Heading`. Jamais de `fontSize` en dur.
3. Espacements : les props `p`, `px`, `gap`, `m` de Radix (échelle 1 à 9). Pas de marge ni
   de padding en pixels dans un `style`.
4. `style={{ }}` reste permis pour la mise en page (grille, largeur, débordement), pas pour
   la couleur, la typo ni l'espacement.
5. L'accent s'obtient sans prop `color` (valeur par défaut) ou par `var(--accent-*)`.
   Jamais `color="iris"` ni `color="blue"` pour dire « action principale ».

## 2. Couleurs qui ont un sens

Une couleur dit un état. Elle ne décore pas.

| Sens                                        | Couleur Radix | Exemples                              |
| ------------------------------------------- | ------------- | ------------------------------------- |
| Bloquant, urgent, en retard, critique       | `red`         | Urgent, RETARD, Critique, Inactif     |
| En attente d'une décision ou d'une pièce    | `amber`       | À qualifier, En attente               |
| Action principale, sélection, lien          | accent        | Bouton d'ajout, onglet actif          |
| En cours, ouvert                            | `blue`        | Ouvert, En cours                      |
| Fait, en service, à jour                    | `green`       | En service, Préventif à jour          |
| Neutre, normal, information secondaire      | `gray`        | Normal, compteurs, métadonnées        |
| Projet                                      | `violet`      | En projet                             |

Références (règle existante, conventions-web 4.5) : interne `blue`, fournisseur `indigo`,
fabricant `violet`, toujours `variant="soft"`.

Un badge est `variant="soft"`. `solid` est réservé à l'alerte qui doit sauter aux yeux
(RETARD), une par ligne au plus.

## 3. Typographie

| Usage                                   | Composant                  |
| --------------------------------------- | -------------------------- |
| Titre de page                           | `PageHeader` (ne pas recoder) |
| Titre de section dans un panneau        | `Heading size="3"`         |
| Corps, libellé de ligne                 | `Text size="2"`            |
| Métadonnées, dates, compteurs           | `Text size="1" color="gray"` |
| Code interne (BRO001, DA-2026-0095)     | `EntityCodeLink` ou `Code size="1"` |

Pas d'italique pour un nom d'équipement ou un libellé. Le gras sert au titre d'une ligne,
pas au reste.

## 4. Gabarit de page

Toute page suit le même squelette, accueils compris :

1. `PageContainer` puis `PageHeader` : icône (celle du menu, jamais l'icône par défaut),
   titre, sous-titre d'une ligne, actions à droite.
2. Onglets si la page en a.
3. `MasterDetailLayout` pour une liste et son détail.

Fil d'Ariane : pas de répétition (« Stock > Stock » devient « Stock »).

## 5. Boutons

1. Une seule action principale par en-tête : `Button size="2" variant="solid"` à droite
   (Nouvelle intervention, Nouvelle demande…).
2. Actions secondaires : `variant="soft" color="gray"`.
3. Destructif : `color="red" variant="soft"`, toujours avec confirmation.
4. `size="1"` seulement dans une ligne de liste ou un panneau dense.
5. Bouton icône seule : `IconButton` avec `aria-label` et `Tooltip`. Pas plus de deux par
   ligne ; au-delà, un menu `DropdownMenu`.
6. Un groupe de choix exclusifs (Accepter, En attente, Rejeter) a des boutons de même
   taille, alignés sur une ligne ou en colonne de largeur fixe (accueil direction, choix
   de l'utilisateur du 2026-11-30, ADT-09).

## 6. Listes et détail

1. Ligne sélectionnée : `var(--accent-3)` et `inset 3px 0 0 var(--accent-9)` (règle
   existante).
2. Une ligne : titre en `Text size="2" weight="medium"`, une ligne de métadonnées en
   `size="1"`, statut à droite.
3. Texte trop long : tronqué avec `…` et `title` au survol. Un libellé ou un compteur
   d'onglet n'est jamais coupé sans `…`.
4. État vide : `EmptyState`, au vouvoiement (« Sélectionnez… »).
5. Fiche de détail : un champ vide n'affiche pas « Vide » en série. Les champs vides sont
   regroupés en fin de section ou masqués derrière « Compléter la fiche ».
6. Cartes côte à côte : seulement si chaque carte garde au moins 280 px. Sinon, une
   colonne.

## 7. Textes

Vouvoiement partout. Règle de sobriété de CLAUDE.md (section 8 point 7).

Pas d'abréviation maison (« iv », « DI », « Auj. ») : un compteur s'écrit icône et nombre,
le libellé entier en `title` au survol (« 6 interventions ouvertes »). Un compteur reste
gris (section 2) ; il ne prend une couleur que s'il signale un état qui attend une action.

## 8. Densité

Tunnel est un outil de travail : on privilégie la densité lisible. Tables et listes en
`size="1"`, pas de grandes marges blanches, pas d'animation décorative, pas de dégradé.

## 9. Contrôle visuel

Un changement d'écran n'est pas fini tant qu'il n'a pas été regardé. Après chaque
modification, capture de la page à 1440 × 900 et à 1024 × 768, comparée à la page de
référence et aux sections 1 à 8. Les écarts sont corrigés avant de rendre la main.

Capture, depuis docs/site :

    npm run ecran -- /interventions /achats [--compte resp] [--pleine-page]

Le script se connecte au dev (`127.0.0.1:8080`, code de la copie de travail du dépôt
principal), écrit un PNG par page et par largeur dans un dossier temporaire et en affiche
les chemins : les ouvrir avec Read pour voir l'écran. Identifiants dans
`~/.config/tunnel/ecran.env` (droits 600, format en tête de `scripts/ecran.mjs`), jamais
dans le dépôt. Les captures montrent des données réelles : elles ne sont ni commitées ni
transmises. Toute écriture vers l'API est bloquée dans le navigateur, sauf la connexion.
Le travail d'un worktree n'est visible qu'une fois rapatrié dans la copie principale.
