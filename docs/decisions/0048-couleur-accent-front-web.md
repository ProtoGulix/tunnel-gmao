# 0048. Couleur d'accent du front web : bleu industriel

- Statut : accepté (2026-11-30)
- Date : 2026-11-30
- Affine : docs/guides/design-web.md (section 1) ; backlog ui-harmonisation, question P1.1

## Contexte

Deux couleurs primaires coexistaient : `config/colorPalette.js` décrivait un bleu
industriel `#1F3A5F`, le thème Radix appliquait `blue` (`#0090FF`). La palette n'était plus
lue que par la barre latérale ; `lib/utils/colorUtils.js` l'importait sans être importé
nulle part. Radix n'a aucune gamme proche de `#1F3A5F` (`indigo` est `#3E63DD` et sert
déjà aux références fournisseur).

## Décision

Décision de l'utilisateur du 2026-11-30 : l'accent du front web est le bleu industriel.

1. Gamme sur mesure de 12 teintes (et variantes transparentes) posée sur la gamme Radix
   `iris`, inutilisée dans web/src, dans `web/src/styles/accent.css` chargé après le CSS
   Radix ; teinte 9 = `#1F3A5F` (boutons pleins, indicateurs), 11 = `#375C8D` (texte en
   accent, contraste 6,8 sur blanc). `AppTheme` passe `accentColor="iris"`.
2. `blue` garde son sens d'état (en cours, ouvert) ; l'action principale, la sélection et
   les liens prennent l'accent.
3. `colorPalette.js` et `colorUtils.js` sont supprimés ; la barre latérale lit
   `var(--accent-9)`.

## Alternatives écartées

- Garder Radix `blue` et supprimer la palette : plus simple, mais l'utilisateur veut
  l'identité du bleu industriel.
- `accentColor="indigo"` : gamme intégrée, mais trop vive et déjà porteuse de sens
  (fournisseur).
- Redéfinir la gamme `blue` : `blue` changerait aussi de sens pour les statuts.

## Conséquences

- Tout le front web change de teinte (boutons principaux, onglets, sélection, focus) : les
  captures du guide sont à reprendre à la prochaine version (CLAUDE.md 12.3).
- Mode clair seulement : si le mode sombre est activé un jour, l'accent redevient l'`iris`
  de Radix tant qu'une gamme sombre n'est pas ajoutée.
- Les boutons qui portent `color="blue"` en dur restent bleu vif : à ramener à l'accent
  écran par écran (backlog ui-harmonisation).
- Le mobile n'utilise pas le thème Radix : non concerné.
