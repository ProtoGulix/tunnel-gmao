# INS-02. Petits points de sécurité

- Statut : faite (2026-12-19)
- Agent : principal
- Branche : fix/integrite-securite
- Dépend de : backlog securite-petits-points.md
- Périmètre d'écriture : backend/api/utils/sanitizer.py, backend/scripts/bootstrap.py, deploy/install.sh, deploy/.env.example, deploy/demo/.env.demo.example, deploy/README.md, docs/site (installation, script de captures), backend/api/supplier_orders/routes.py, deploy/docker-compose.yml, deploy/nginx/tunnel.conf.template, mobile/index.html, backend/tests

## Critères d'acceptation

- [x] Nom du CSV fournisseur assaini et entre guillemets : test_safe_filename.py
- [x] `db` : no-new-privileges, cap_drop ALL et les cinq capacités de l'entrypoint ; `api` : read_only, tmpfs /tmp
- [x] Polices Google retirées du mobile (Inter chargée, jamais utilisée) et de la CSP
- [x] Mot de passe du premier admin hors des journaux : mot de passe saisi par l'admin pendant install.sh (demande de l'utilisateur du 2026-12-19), à défaut `ADMIN_PASSWORD` ou tiré au hasard, rangé dans deploy/.env (`ADMIN_INITIAL_PASSWORD`, entre apostrophes), jamais affiché ; repli sur l'ancien affichage sans la variable ; test_bootstrap_mot_de_passe.py, tests d'intégration connectés avec la variable

## Compte rendu final

Compose essayé sur des conteneurs jetables : postgres:15 démarre, redémarre et écrit avec
les capacités réduites ; l'image de l'API démarre en lecture seule (bootstrap, migrations,
santé 200), PDF WeasyPrint et QR code produits. « Fontconfig error: No writable cache
directories » existait déjà sans lecture seule. Aucun changement visible : la police du
mobile est la police système depuis toujours.
