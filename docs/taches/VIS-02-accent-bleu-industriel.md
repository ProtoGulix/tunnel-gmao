# VIS-02. Accent du front web en bleu industriel

- Statut : faite (2026-11-30), une réserve : pages connectées non regardées
- Agent : principal
- Branche : feat/accent-bleu-industriel (depuis develop, ADR 0008)
- Dépend de : ADR 0048, VIS-01
- Périmètre d'écriture : web/src/styles/accent.css, web/src/main.jsx, web/src/app/AppTheme.jsx, web/src/components/layout/Sidebar.jsx et Layout.jsx (commentaire), suppression de config/colorPalette.js et lib/utils/colorUtils.js, docs/decisions/0048, docs/guides (design-web, architecture-web, conventions-web), docs/backlog/ui-harmonisation.md, CHANGELOG, ETAT. Exclus : les 53 `color="blue"` en dur (backlog), mobile/.

## Contexte

Question P1.1 du backlog ui-harmonisation, tranchée par l'utilisateur le 2026-11-30 :
l'accent Radix passe sur une teinte proche de `#1F3A5F`, la palette maison disparaît.

## Critères d'acceptation

- [x] `--accent-9` vaut `#1f3a5f` sur l'écran réel (lu dans le navigateur sur le dev : accent `iris`, `--accent-11` `#375c8d`, bouton « Se connecter » `rgb(31, 58, 95)`)
- [x] plus aucune référence à `colorPalette` ni `colorUtils` dans web/src
- [x] ADR 0048 ; design-web.md à jour (accent et sens de `blue`)
- [ ] pages connectées regardées à 1440 × 900 et 1024 × 768 (Interventions, Accueil, Achats)
- [x] scripts/check.sh vert
- [x] CHANGELOG (« Non publié ») à jour

## Compte rendu final

Fait : gamme de 12 teintes et variantes transparentes calculée en OKLCH autour de `#1F3A5F`
(teintes 1 à 8 sur le profil de clarté de Radix `blue`, teinte de `#1F3A5F`), écrite en dur
dans `accent.css` ; `AppTheme` en `iris` ; barre latérale sur `var(--accent-9)` ; palette et
utilitaire mort supprimés. Contrastes sur blanc : teinte 9 à 11,5, teinte 11 à 6,8.

NON VÉRIFIÉ : rendu des pages après connexion (identifiants de capture à fournir par
l'utilisateur dans `~/.config/tunnel/ecran.env`) ; mode sombre (non actif, gamme non fournie).
Guide : texte inchangé, captures à reprendre à la prochaine version.

Reviewer : APPROUVÉ AVEC RÉSERVES. Traitée : item P1.1 du backlog réécrit (texte périmé),
numérotation remise en ordre. Acceptées : pages connectées non regardées (ci-dessus),
53 `color="blue"` en dur (backlog P1.5), mode sombre (ADR 0048).
