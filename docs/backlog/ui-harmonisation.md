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

1. FAIT (2026-11-30, ADR 0048, [VIS-02](../taches/VIS-02-accent-bleu-industriel.md)).
   Couleur primaire : accent Radix en bleu industriel `#1F3A5F`, `colorPalette.js`
   supprimé.
2. FAIT (2026-11-30, [VIS-01](../taches/VIS-01-controle-visuel-headless.md)). Raccrocher
   design-web.md : CLAUDE.md (section 4), .claude/agents/frontend-dev.md, renvoi en tête
   de conventions-web.md.
3. FAIT (2026-11-30, [VIS-03](../taches/VIS-03-fondations-ui.md)). Règle eslint
   `design-web/no-hardcoded-style` (plugin local `web/eslint.design-web.mjs`, en
   avertissement, fichiers .jsx) : couleur ou `fontSize` en dur. Départ : 73 couleurs
   (26 fichiers), 92 `fontSize` (54 fichiers). À passer en erreur une fois à zéro ; le lint
   ne tourne pas dans check.sh (475 problèmes préexistants). Limites connues : noms de
   couleur (`"red"`), `hsl(` et `fontSize` indirects non vus ; un texte « #1234 » serait
   signalé à tort (aucun cas au relevé).
4. FAIT (2026-11-30, VIS-03). `PageHeader` : sans icône fournie, celle de la page dans le
   menu ; plus d'icône par défaut.
5. FAIT (2026-12-02, [VIS-12](../taches/VIS-12-boutons-accent.md)) pour les `Button`, `IconButton`, `Select.Trigger` et la pagination. Relevé d'origine : 53 `Button` ou `IconButton` portent `color="blue"` en dur (relevé du 2026-11-30) : ils
   restent bleu vif à côté de l'accent. Retirer la prop quand c'est l'action principale,
   écran par écran avec la P2.
5d. FAIT (2026-12-02, [VIS-13](../taches/VIS-13-bleus-accent.md)). Relevé d'origine : reste du bleu vif, hors P1.5 : 149 `var(--blue-*)` en style, dont ceux de sélection ou d'action à passer en `var(--accent-*)` (cadre et boutons radio maison du formulaire de plan préventif, sélection des tâches du formulaire d'action, `accentColor` de `ActionTaskSection`) ; codes de plan en badge bleu (à passer en `Code`). Les badges `blue` d'état (en cours, ouvert) et de référence interne restent (design-web 2). `components/ui/DetailPanel.jsx` n'est plus importé nulle part : à supprimer.
5e. FAIT (2026-12-19, [VIS-14](../taches/VIS-14-fin-backlog-design.md)). Relevé d'origine : bleus laissés par VIS-13, à trancher : icônes de titre de section ou de carte (`TaskSearchColumn`, `DayContextLeftColumn`, `SupplierOrderHeader`, `DetailHeader` des achats, `DaInfoCard`, `SupplierOrderComparatorTab`, `ComparatorTableHeader`, `DispatchBanner`, `PurchaseRequestSessionRow`, `OccurrencesSummary`, `CloseInterventionOverlay`), icônes de KPI de `SummaryTab`, jour courant de `WeekCalendar`, filtre « Actifs » de `useSupplierOrderFilters`. Design-web 2 : une couleur ne décore pas, donc gris ou accent selon le cas.
5b. FAIT (2026-11-30, VIS-03). Menu latéral : il défilait sans le montrer (Stock et Demandes
   d'achat masqués à 768 px de haut) ; ombre en bas tant qu'il reste des entrées.
5c. Relevé à l'écran du 2026-11-30 (`npm run ecran`) :
   - Accueil direction : bouton « Demande d'inter » coupé sans « … », aux deux largeurs ;
   - FAIT (VIS-06) Achats, liste à 1 024 px : colonnes masquées sans indice ;
   - console : un composant passe une prop inconnue à un élément du DOM (avertissement
     React, composant non identifié) ;
   - `PageHeader` : fond en dégradé, contraire à design-web 8.
   - Coordination : noms d'équipement « 0 » en base (L025, L003, L008), donnée à corriger.
   - FAIT (VIS-14, gris validé par l'utilisateur le 2026-12-19) `PRIORITY_CONFIG` (`config/interventionTypes.js`) : priorité « normale » en bleu, alors
     que design-web 2 met le normal en gris ; visible dans la bordure gauche des lignes
     d'Interventions et les badges de priorité de tout le front. À trancher pour tout le
     front d'un coup.
   - FAIT (VIS-14, avec Bilan, Préventif d'administration et accueil acheteur) Administration à 1 024 px : le contenu des onglets colle au menu latéral, sans marge
     (déjà le cas avant VIS-08).
   - FAIT (VIS-12) Pagination des tableaux (`DataTable`) : page active en bleu vif.

## P2 : écrans, par ordre d'usage

6. **Coordination** : FAIT (2026-11-30, [VIS-04](../taches/VIS-04-coordination.md)). Restent deux composants partagés : « Ajouter une tâche… » en italique (`components/tasks/GhostCreateRow.jsx`), padding et rayons en dur dans `GroupCard`. Relevé d'origine : 835 lignes : découpage en composants, styles en ligne remplacés
   par les props Radix, noms d'équipement en italique retirés, bouton « Nouvelle inter »
   remis en taille standard et en toutes lettres, « Sélectionne » au vouvoiement.
7. **Accueil direction** : FAIT pour la vue direction (2026-11-30, [VIS-05](../taches/VIS-05-accueil-direction.md)) : `PageHeader` déjà en place depuis ADT-08, boutons de décision gardés en colonne (choix ADT-09, design-web 5.6 adapté). Restent les vues technicien (`HomeSplit`, `TasksPane` au-delà de 200 lignes) et acheteur : 7 avertissements d'apparence, italique, `color="blue"` ; la vue d'accueil suit le rôle (`GET /home-view/me`) et le compte de capture est administrateur, affecté à la vue direction. À faire par l'utilisateur : créer en dev un compte TECH et un compte ACHETEUR, puis les ajouter à `~/.config/tunnel/ecran.env` (`ECRAN_EMAIL_TECH`, `ECRAN_MOT_DE_PASSE_TECH`, `ECRAN_EMAIL_ACHETEUR`, `ECRAN_MOT_DE_PASSE_ACHETEUR`) ; captures ensuite avec `--compte tech` et `--compte acheteur`. Relevé d'origine : (HomeSplit) : en-tête maison sans `PageHeader` ni fil
   d'Ariane ; boutons Accepter, En attente, Rejeter empilés et de couleurs vives à
   aligner en groupe homogène (design-web 5.6).
8. **Achats** : FAIT (2026-11-30, [VIS-06](../taches/VIS-06-achats.md)). Bouton « Confirmer le dispatch » remis à l'accent et `INTERVENTION_STATUS_COLORS` (mort, clés jamais alignées sur les statuts réels) supprimé dans la même tâche. Reste : état vide du détail différent de celui de `MasterDetailLayout`. Relevé d'origine : **Achats, détail d'une demande** : trois cartes trop étroites, valeurs coupées sans
   « … » (« ferm », « norm », code d'intervention), date sur trois lignes. Passer en une
   colonne sous 1 280 px (design-web 6.6). « Nouvelle demande » est en gris alors que
   c'est l'action principale.
9. **Interventions** : FAIT (2026-12-01, [VIS-07](../taches/VIS-07-interventions-filtre.md)) : liste déroulante à la place des segments. Relevé d'origine : **Interventions** : compteur d'onglet coupé (« À archiver (1 »).
10. **Administration** : FAIT (2026-12-01, [VIS-08](../taches/VIS-08-administration.md)) pour l'onglet Utilisateurs et le bouton « Rafraîchir » de tous les tableaux. Relevé d'origine : **Administration** : quatre boutons icônes colorés par ligne sans libellé, à passer en
   menu ; « Rafraîchir » en bleu plein concurrence « Nouvel utilisateur ».
11. **Équipements, fiche** : FAIT (2026-12-01, [VIS-09](../taches/VIS-09-fiche-equipement-vides.md)). À voir à l'usage : vider un champ renseigné, groupe des vides replié, le fait disparaître de l'écran après l'enregistrement (conforme à la règle, peut surprendre). Relevé d'origine : **Équipements, fiche** : « Vide » répété sur la moitié des champs (design-web 6.5).
12. **Préventif** : FAIT (2026-12-01, [VIS-10](../taches/VIS-10-preventif-nouveau-plan.md)) : « Nouveau plan » dans l'en-tête de page. Restent (P1.5) : formulaire de plan (« Créer le plan » et cadre en `blue`), boutons du détail (« Modifier » `blue`, « Désactiver » `orange`), code du plan en badge bleu dans le détail. Relevé d'origine : **Préventif** : bouton « Nouveau » collé au bouton « Actifs seulement ».
13. FAIT (2026-12-02, [VIS-11](../taches/VIS-11-fil-ariane.md)). Relevé d'origine : fils d'Ariane redondants : « Stock > Stock », « Administration > Administration ».

## P3 : dette

14. Composants en double entre ui/ et layout/ : MobileHeader, BrandLogo, SidebarFooter,
    SidebarActionButton.
15. Tailles de fichiers hors convention (voir mesures).
16. NON VÉRIFIÉ : rendu sous 1 024 px (le redimensionnement de la fenêtre n'a pas pris
    effet pendant le relevé) et front mobile.
