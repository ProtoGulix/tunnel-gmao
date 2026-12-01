# VIS-08. Administration : actions des utilisateurs et bouton « Rafraîchir »

- Statut : faite (2026-12-01)
- Agent : principal (petite correction)
- Branche : fix/admin-ui (depuis develop, ADR 0008)
- Dépend de : VIS-01 ; backlog ui-harmonisation P2.10
- Périmètre d'écriture : web/src/components/admin/AdminUsersTable.jsx, web/src/components/admin/UserRowActions.jsx, userRowActions.js et userRowActions.test.js (nouveaux), web/src/components/ui/TableHeader.jsx (variante du bouton Rafraîchir), docs/site/scripts/ecran.mjs (clic par libellé accessible), docs/site/administrateur/utilisateurs.md, docs/backlog/ui-harmonisation.md, CHANGELOG, ETAT.

## Contexte

Quatre boutons icônes colorés par ligne d'utilisateur (design-web 5.5 : deux au plus, puis
un menu) ; « Rafraîchir » de l'en-tête commun des tableaux en bouton plein, concurrent de
l'action principale dans chaque tableau qui l'affiche.

## Critères d'acceptation

- [x] ligne d'utilisateur : crayon (Modifier) et menu « … » (Changer le rôle, Réinitialiser le mot de passe, Activer ou Désactiver en rouge), infobulles et `aria-label` (capture, menu ouvert)
- [x] « Rafraîchir » en `soft gray` (capture de l'onglet Utilisateurs)
- [x] test `userRowActions.test.js` (5 cas : menu vide sans droit, une entrée par droit, ordre, Désactiver destructif, Activer)
- [x] droits inchangés : chaque entrée garde son contrôle `can(PERM.users.…)` ; menu absent si aucune entrée
- [x] guide aligné
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié ») à jour

## Compte rendu final

Fait : `UserRowActions` (57 lignes) ; `AdminUsersTable.jsx` repasse sous 200 lignes ; les
fenêtres de confirmation existantes sont appelées par les mêmes fonctions. `TableHeader` :
« Rafraîchir » en variante secondaire pour tous les tableaux qui l'affichent (affiché par
défaut). Script de capture : `--clic` trouve aussi un bouton par son `aria-label`.

NON VÉRIFIÉ : autres tableaux qui affichent « Rafraîchir » (onglets Sécurité, Audit…), le clic
de capture ayant touché le sous-titre au lieu de l'onglet ; clics d'écriture (bloqués). Notés
au backlog : marge absente à 1 024 px (préexistante), page active de la pagination en bleu vif.

Reviewer : APPROUVÉ AVEC RÉSERVES. Traitée : la règle des entrées du menu (une par droit,
menu vide sans droit) sort dans `userMenuEntries`, testée sous `node --test` (le reviewer
avait tenté `vitest`, que le projet n'utilise pas). Ligne trop longue du guide recoupée.
