# INS-07. Montée react-router 7 sur le mobile

- Statut : faite (2026-12-19)
- Agent : principal
- Branche : chore/montee-react-router-mobile (depuis develop)
- Dépend de : spike 0006 (priorité 4), accord de l'utilisateur du 2026-12-19
- Périmètre d'écriture : mobile/package.json, mobile/package-lock.json, docs

## Critères d'acceptation

- [x] `npm audit --omit=dev` du mobile : 0 vulnérabilité
- [x] Aucun usage touché par les changements de la v7 (une seule route `*`, de repli ; aucun lien relatif, seulement des chemins absolus et `navigate(-1)`)
- [x] Build et check.sh verts ; build servi et ouvert dans Chromium headless : redirection vers la connexion, route inconnue redirigée, aucune erreur dans la console

## Compte rendu final

react-router-dom 6.30.6 → 7.18.8, sans changement de code. NON VÉRIFIÉ : écrans connectés
(saisie d'action, détail d'intervention) dans un navigateur, faute d'identifiants de test
sur le dev ; à essayer sur un téléphone avant la prochaine version.
