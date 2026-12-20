# Interventions et tâches

Une intervention est le chantier de maintenance sur un équipement. Elle se découpe en
tâches. Le travail réel est saisi par les techniciens sous forme d'actions ; vous, vous
créez, confiez, clôturez et rouvrez.

![Page Interventions : la liste à gauche, le détail d'une intervention à droite](/captures/web-direction-interventions.webp)

## La page Interventions

Ouvrez **Interventions**. L'onglet « Interventions » est en deux parties.

- **La liste**, à gauche, avec une recherche et, dessous, une liste déroulante pour choisir
  le groupe : **À faire**, **Bloqué**, **Projets**, **À archiver**, ou **Tout**. Le nombre
  d'interventions de chaque groupe, recherche comprise, est entre parenthèses. La liste
  s'affiche par 50 ; la pagination en bas de colonne (« Page 1 / 8 », flèches) change de page, et un sélecteur règle le nombre par page (25, 50, 100 ou 200).
- **Le détail**, à droite, avec en en-tête l'équipement, le code, le titre, le **Statut**,
  la **Priorité**, le type et un lien vers la demande liée. Les onglets sont **Actions**,
  **Tâches**, **Achats**, **Demande** (si une demande est liée), **Résumé**, **Fiche** et
  **Historique**.

Le menu « ⋯ » de l'en-tête propose « Demander le pointage », « Copier le code » et
« Supprimer ».

![Menu ⋯ de l'en-tête : Demander le pointage, Copier le code, Supprimer](/captures/web-direction-intervention-menu.webp)

Le bouton **Exporter les fiches fermées** (en haut de la page) ouvre la fenêtre « Fiches
fermées : exporter ou archiver ». Choisissez la période de fermeture et, si besoin, un
équipement (la case **Inclure les fiches déjà imprimées** ajoute celles déjà archivées) : la fenêtre affiche aussitôt le nombre de fiches concernées (100 au maximum,
rangées par équipement puis par date de fermeture). Deux blocs proposent ensuite d'agir sur
ces fiches.

- **Exporter** : imprimer en PDF ou télécharger en ZIP. Une fois les fiches imprimées,
  **Marquer ces fiches comme imprimées** les archive.
- **Archiver** : archiver les fiches sans les imprimer (voir ci-dessous).

![Fenêtre Fiches fermées : période d'octobre, 15 fiches trouvées, blocs Exporter et Archiver](/captures/web-direction-export-fiches.webp)

### Archiver des interventions fermées

Une intervention fermée reste dans le groupe **À archiver** tant que sa fiche n'est pas
marquée imprimée. Archiver une intervention, c'est marquer sa fiche imprimée : elle sort
alors des listes, et l'historique de l'équipement la montre avec le badge « Archivée ».

Pour une seule intervention fermée : onglet **Fiche**, **Marquer comme imprimée**, puis
**Confirmer**. Mêmes règles que l'archivage en masse : intervention fermée seulement,
réservé aux responsables et aux administrateurs.

Pour archiver d'un coup les interventions fermées d'une période, sans les imprimer, ouvrez
**Exporter les fiches fermées**, choisissez la période (et un équipement si besoin), puis,
dans le bloc **Archiver**, cliquez sur **Archiver N fiches** et confirmez. Les limites sont
celles de l'export : 100 fiches au maximum par période, réservé aux responsables et aux
administrateurs. Chaque fiche archivée est tracée dans l'audit, avec son auteur et sa date.
L'archivage est irrévocable : une fiche archivée ne peut plus être désarchivée, et une
intervention archivée ne peut plus être rouverte (la base de données le refuse). Pour
reprendre le travail sur un équipement, créez une nouvelle intervention. Vérifiez la période
avant de confirmer.

![Confirmation d'archivage de 15 fiches, avec le rappel que l'archivage est irrévocable](/captures/web-direction-export-archiver.webp)

## Créer une intervention

Cliquez sur **Nouvelle intervention**. La fenêtre est la même depuis la page
Interventions et depuis la [Coordination](/responsable/coordination).

1. Cherchez l'équipement.
2. **Choisissez une demande** dans la liste « Demandes ouvertes » de l'équipement, ou
   saisissez le demandeur, le service (facultatif) et la description.
3. Indiquez la **date de prise en charge**, le **technicien pilote**, le **type** et la
   **priorité**. Le type, le technicien et la date sont obligatoires.
4. Cliquez sur **Enregistrer**.

![Fenêtre Nouvelle intervention : l'équipement choisi, sa demande ouverte sélectionnée à gauche, puis date, technicien pilote, type et priorité](/captures/web-direction-intervention-creation.webp)

Si vous avez saisi une nouvelle demande, la demande et l'intervention sont créées ensemble :
si l'une échoue, rien n'est écrit. Cette demande est « directe » et **ne notifie
personne**. Les tâches s'ajoutent ensuite, dans l'onglet **Tâches**.

Les types proposés dépendent de la classe de l'équipement : une classe sans réglage accepte
tous les types.

## Les tâches

![Cycle de vie d'une tâche : à faire, en cours, terminée ou annulée, avec ce qui déclenche chaque passage](/schemas/cycle-tache.svg)

L'onglet **Tâches** affiche une ligne par tâche :

- le **statut** : À faire, En cours, Terminée ou Annulée ;
- le libellé, avec le badge « Optionnelle » pour une tâche facultative ;
- les boutons **Terminé** et **Annuler** (voir plus bas) ;
- le **garant** : un rond avec les initiales de la personne, ou « + » si personne n'est
  affecté ;
- l'**échéance**.

Une tâche vient d'un responsable, d'un technicien ou d'une étape de gamme préventive. Pour
une intervention préventive, une barre « Gamme : X / Y terminée(s) » montre l'avancement et
signale les étapes obligatoires en attente.

![Onglet Tâches d'une intervention préventive : barre de gamme, tâches à faire avec Terminé, Annuler, garant et échéance](/captures/web-direction-intervention-taches.webp)

### Ajouter une tâche

Cliquez sur la ligne « Ajouter une tâche… », saisissez le libellé, choisissez
éventuellement la personne affectée et la date, puis cliquez sur **Créer**.

![Ligne Ajouter une tâche remplie : libellé, personne affectée, date et Créer](/captures/web-direction-tache-creation.webp)

### Affecter un garant

Le **garant** est la personne affectée à la tâche : elle répond de sa finalisation. Cliquez
sur son rond d'initiales (ou sur « + »), puis choisissez une personne dans la liste, ou
« Non assigné ».

![Choix du garant sur la première tâche ; au survol, les icônes Annuler et corbeille](/captures/web-direction-tache-garant.webp)

Un garant n'est pas forcément celui qui fait le travail. Les **exécutants** sont ceux qui
saisissent des actions sur la tâche. Le [Bilan](/responsable/bilan) mesure l'écart, sans
nommer personne.

::: info Motif demandé
Dans la configuration de départ, changer l'affectation ou l'échéance d'une tâche ouvre la
fenêtre « Raison de la modification ». C'est une règle d'audit : l'administrateur peut la
changer. Voir [Audit et motifs](/responsable/audit-motifs).
:::

### Quand une tâche avance

Une tâche passe « En cours » puis « Terminée » quand un technicien saisit une action et la
lie à la tâche. Le badge de statut ne se modifie pas à la main.

### Clore ou abandonner une tâche en coordination

En réunion de coordination, vous constatez qu'une tâche est faite sans qu'aucune action
n'ait été saisie, ou qu'elle n'a plus lieu d'être. Les boutons **Terminé** et **Annuler**
sont réservés au responsable et à l'administrateur. Ils apparaissent sur les tâches « à
faire » ou « en cours ».

1. Cliquez sur **Terminé** (travail fait) ou **Annuler** (tâche abandonnée).
2. La fenêtre de motif s'ouvre **toujours**. Choisissez une raison.
3. Cliquez sur **Confirmer**. Si vous fermez la fenêtre sans choisir, la tâche reste telle
   quelle.

![Fenêtre de motif ouverte par Terminé, avec la liste des raisons](/captures/web-direction-tache-motif.webp)

Les raisons proposées dans la configuration de départ :

| Bouton | Raisons |
| --- | --- |
| Terminé | Réalisée sans action saisie ; Traitée dans une autre intervention ; Autre raison |
| Annuler | Plus nécessaire ; Doublon ; Traitée dans une autre intervention ; Autre raison |

« Annuler » met la tâche au statut **Annulée**. Avec « Autre raison », la **Précision** est
obligatoire. Une tâche clôturée ainsi n'ajoute aucun temps : aucune action n'est créée
à votre place. L'auteur de la clôture est enregistré.

Une icône « Annuler » apparaît aussi au survol d'une tâche : elle fait la même chose que
le bouton. Annuler une **étape obligatoire** d'un plan préventif est réservé au
responsable et à l'administrateur. Des icônes permettent de « Remettre à faire » une tâche
terminée ou d'« Annuler l'exclusion » d'une tâche annulée, avec un motif.

### Supprimer une tâche

La corbeille n'est active que pour une tâche « à faire » sans action liée, sur une
intervention non fermée. Un compte à rebours de 5 secondes laisse le temps d'annuler. Un
motif est demandé.

## Clore une intervention

Dans l'en-tête du détail, ouvrez la liste **Statut** et choisissez **Fermé**. Les
statuts proposés sont : Ouvert, Attente pièces, Attente production et Fermé.

Changer la **priorité** (liste voisine) demande un motif. La frise de l'onglet Historique et la fiche PDF indiquent l'auteur de chaque changement de statut et, s'il y en a un, son motif.

![Liste Statut ouverte dans l'en-tête d'une intervention](/captures/web-direction-intervention-statut.webp)

- **Les tâches obligatoires doivent être réglées.** Tant qu'une tâche non facultative est
  « à faire » ou « en cours », l'API refuse : « Impossible de fermer : N tâche(s)
  non-optionnelle(s) en attente. ». Réglez-les, ou clôturez-les en coordination (voir
  plus haut).
- **Un motif peut être demandé**, selon les règles d'audit.
- La **demande liée se clôture avec l'intervention**.
- Une intervention fermée est **verrouillée** : plus aucune écriture sur elle, ses actions
  ou ses tâches, sauf le changement de statut qui permet de la rouvrir (avec un motif).

Dans le formulaire d'action du web, la question « L'intervention est-elle terminée ? »
propose aussi « Oui, clôturer » ou « Non, laisser ouverte ». Elle passe par les mêmes
contrôles.

## Rouvrir une intervention

Sur une intervention fermée, changez le **Statut** pour un autre statut. La fenêtre de
motif s'ouvre **toujours**, avec trois raisons dans la configuration de départ :

- Clôturée par erreur ;
- Travail à reprendre ;
- Autre raison (la **Précision** est alors obligatoire).

![Fenêtre de motif à la réouverture, avec ses trois raisons](/captures/web-direction-intervention-rouvrir.webp)

La réouverture a trois effets, dans la même opération :

- la demande liée repasse « acceptée » ;
- l'occurrence préventive liée, si elle était « Clôturée », repasse « En cours » ;
- l'événement est inscrit dans le journal, avec votre nom et le motif.

Pour le préventif, la prochaine échéance repart de la nouvelle clôture (voir
[Préventif](/responsable/preventif)).

## Supprimer une intervention

Le menu « ⋯ » propose « Supprimer ». Il est grisé, avec une explication, si l'intervention
est fermée ou si elle a des actions ou des achats. Un motif est demandé. Si une demande est
liée, vous choisissez son sort : **Rouvrir la demande** ou **Supprimer aussi la demande**.
Pour une demande venue du préventif, seule la réouverture est possible.
