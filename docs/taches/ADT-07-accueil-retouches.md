# ADT-07. Accueil direction : pastille « En attente », cartes tronquées

- Statut : faite
- Agent : agent principal (petite correction)
- Branche : feat/accueil-direction-retouches
- Dépend de : ADT-05, ADT-06
- Périmètre d'écriture : web/src/components/home/, web/src/hooks/home/, docs/site/responsable/accueil.md, captures de l'accueil, CHANGELOG.md, docs/ETAT.md, cette fiche.

Retour de l'utilisateur du 2026-11-29 sur l'écran en dev : une demande en attente n'a pas de bouton « En attente » et rien ne dit pourquoi ; la carte acheteur (10 lignes) repousse la carte production hors de l'écran.

## Critères d'acceptation

- [x] une demande `en_attente` porte une pastille « En attente » dans « À trancher »
- [x] chaque carte de blocage montre 5 lignes, puis « Voir les N autres » / « Réduire », même règle que « Plus de 90 jours »
- [x] guide à jour, captures de l'accueil reprises et relues ; check.sh vert, docs:build sans lien mort

Relecture : reviewer APPROUVÉ (2026-11-29), réserves de mise en forme traitées.

## Compte rendu

- `visibleOld` et `OLD_LIMIT` deviennent `visibleItems` et `LIST_LIMIT` (une seule limite) ; bouton commun `ShowMoreButton`.
