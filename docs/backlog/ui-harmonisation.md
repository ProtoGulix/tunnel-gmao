# Harmonisation visuelle du front web (état des lieux du 2026-11-30)

Relevé à l'écran sur tunnel-dev (v5.15.3, compte admin, largeur 1372 px) et dans
web/src. Cadre cible : docs/guides/design-web.md. Le front mobile (/m) n'a pas été vu.

## Constat d'ensemble

La base est saine : Radix Themes, Lucide, `MasterDetailLayout`, `PageHeader`, une page
de référence propre (Interventions). Le désordre vient de ce que le cadre visuel n'est
écrit nulle part de façon trouvable : conventions-web.md fait 1 814 lignes, presque
toutes sur la structure du code, et l'agent frontend-dev ne reçoit aucune règle
d'apparence. Chaque écran réinvente donc ses couleurs et ses tailles.

Mesures dans web/src (344 fichiers .jsx) :

| Indicateur                                 | Valeur |
| ------------------------------------------ | ------ |
| `style={{ }}` en ligne                     | 1 684  |
| `fontSize` en dur                          | 89     |
| Couleurs `#hex` dans des .jsx              | 59 (20 fichiers) |
| Pages au-delà de 50 lignes                 | 10 (CoordinationPage : 835) |
| Composants au-delà de 200 lignes           | 70     |
| Couleurs Radix utilisées                   | 10 (`sky`, `crimson` une fois chacune) |

À l'écran, chaque page mélange 11 à 12 tailles de texte et 11 à 14 couleurs posées en
style ; la Coordination compte plus de 1 100 éléments stylés en ligne.

## P1 : fondations (avant toute retouche d'écran)

1. **Question à trancher : couleur primaire.** `config/colorPalette.js` décrit un bleu
   industriel `#1F3A5F` et des états Material, le thème Radix applique `blue`. Les deux
   coexistent (palette importée par `layout/Sidebar.jsx` et `lib/utils/colorUtils.js`,
   recompté le 2026-11-30). Choix : garder Radix `blue` et supprimer la
   palette, ou passer l'accent Radix sur une teinte proche de `#1F3A5F`. ADR attendu.
2. FAIT (2026-11-30, [VIS-01](../taches/VIS-01-controle-visuel-headless.md)). Raccrocher design-web.md : une ligne dans CLAUDE.md (section 4, Fronts), une consigne
   dans .claude/agents/frontend-dev.md (« lis design-web.md avant tout écran »), un renvoi
   en tête de conventions-web.md.
3. Règle eslint (sans nouvelle dépendance, `no-restricted-syntax`) : refuser `#hex`,
   `rgb(`, `rgba(` et `fontSize` dans les objets `style`. D'abord en avertissement, pour
   mesurer.
4. `PageHeader` : l'icône par défaut `ClipboardList` s'affiche sur Préventif, Stock, Achats
   et Administration. Prendre l'icône du `PAGE_CONFIG` de la page.

## P2 : écrans, par ordre d'usage

5. **Coordination** (835 lignes) : découpage en composants, styles en ligne remplacés
   par les props Radix, noms d'équipement en italique retirés, bouton « Nouvelle inter »
   remis en taille standard et en toutes lettres, « Sélectionne » au vouvoiement.
6. **Accueil direction** (HomeSplit) : en-tête maison sans `PageHeader` ni fil
   d'Ariane ; boutons Accepter, En attente, Rejeter empilés et de couleurs vives à
   aligner en groupe homogène (design-web 5.6).
7. **Achats, détail d'une demande** : trois cartes trop étroites, valeurs coupées sans
   « … » (« ferm », « norm », code d'intervention), date sur trois lignes. Passer en une
   colonne sous 1 280 px (design-web 6.6). « Nouvelle demande » est en gris alors que
   c'est l'action principale.
8. **Interventions** : compteur d'onglet coupé (« À archiver (1 »).
9. **Administration** : quatre boutons icônes colorés par ligne sans libellé, à passer en
   menu ; « Rafraîchir » en bleu plein concurrence « Nouvel utilisateur ».
10. **Équipements, fiche** : « Vide » répété sur la moitié des champs (design-web 6.5).
11. **Préventif** : bouton « Nouveau » collé au bouton « Actifs seulement ».
12. Fils d'Ariane redondants : « Stock > Stock », « Administration > Administration ».

## P3 : dette

13. Composants en double entre ui/ et layout/ : MobileHeader, BrandLogo, SidebarFooter,
    SidebarActionButton.
14. Tailles de fichiers hors convention (voir mesures).
15. NON VÉRIFIÉ : rendu sous 1 024 px (le redimensionnement de la fenêtre n'a pas pris
    effet pendant le relevé) et front mobile.
