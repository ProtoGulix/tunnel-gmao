# ADT-09. Accueil direction : boutons en colonne, barres de « Où ça s'entasse »

- Statut : faite
- Agent : agent principal (petite correction)
- Branche : feat/accueil-boutons-barres
- Dépend de : ADT-08
- Périmètre d'écriture : web/src/components/home/ (DecisionRow, BarList, PileUp), web/src/pages/home/TechnicalDirectionHomeView.jsx, docs/site/responsable/accueil.md, captures de l'accueil, CHANGELOG.md, docs/ETAT.md, cette fiche.

Demande de l'utilisateur du 2026-11-30, dispositions choisies sur aperçu : boutons en colonne à gauche de chaque demande ; barre fine sous le nom, âge de la plus ancienne en rouge au-delà de la tranche la plus ancienne.

## Critères d'acceptation

- [x] « À trancher » : Accepter, En attente, Rejeter en colonne de largeur fixe à gauche, texte à droite
- [x] « Où ça s'entasse » : ligne sans fond, nom et chiffres, barre fine sur rail visible ; âge en rouge à partir du début de la tranche la plus ancienne de l'API (pas de seuil en dur)
- [x] guide et captures repris et relus ; check.sh vert, docs:build sans lien mort

## Compte rendu

- Relecture : reviewer APPROUVÉ AVEC RÉSERVES ; règle du rouge extraite (`pileUpItem`) et testée, « à partir de » dans le guide ; la ligne d'explication sous le titre reste (elle seule dit ce qu'est l'âge affiché).
- BarList prend `noteColor` ; PileUp reçoit `oldFromDays` (oldestBucket des tranches de l'API). Le bilan détaillé (tranches d'âge) garde le même composant.
- Pastilles (Urgente, En attente) passées sur la ligne des repères : sur un titre long, elles prenaient une ligne à elles seules.
