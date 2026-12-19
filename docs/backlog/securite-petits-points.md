# Petits points de sécurité (tri du 2026-11-19)

Réserves des étapes 2, 3c, 3d, 5 et de la bascule, toujours vraies. Gravité faible.
Traités le 2026-12-19 (INS-02) : nom du CSV fournisseur assaini, Compose durci (`db` sans
capacités inutiles, `api` en lecture seule), polices Google retirées du mobile et de la CSP, mot de passe du premier admin
hors des journaux (`ADMIN_INITIAL_PASSWORD` dans deploy/.env).

- Premier admin : pas de changement de mot de passe forcé à la première connexion
  (le mot de passe n'est plus dans les journaux depuis INS-02).
- Aucun test ne fige la liste des routes publiques (backend/api/auth/middleware.py:15-24).
- deploy/web.Dockerfile.dockerignore ne liste ni archives-bascule ni bascule.conf.
- Bascule : `inspect.json` d'archive écrit sans chmod (deploy/basculer-production.sh:276).
- En-têtes de sécurité posés deux fois (backend/api/app.py:142-155 et nginx), avec une
  Permissions-Policy divergente (camera=() contre camera=(self)).
