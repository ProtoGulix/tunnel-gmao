# INS-02. Petits points de sécurité

- Statut : faite (2026-12-19), sauf le mot de passe du premier admin (choix de l'utilisateur attendu)
- Agent : principal
- Branche : fix/integrite-securite
- Dépend de : backlog securite-petits-points.md
- Périmètre d'écriture : backend/api/utils/sanitizer.py, backend/api/supplier_orders/routes.py, deploy/docker-compose.yml, deploy/nginx/tunnel.conf.template, mobile/index.html, backend/tests

## Critères d'acceptation

- [x] Nom du CSV fournisseur assaini et entre guillemets : test_safe_filename.py
- [x] `db` : no-new-privileges, cap_drop ALL et les cinq capacités de l'entrypoint ; `api` : read_only, tmpfs /tmp
- [x] Polices Google retirées du mobile (Inter chargée, jamais utilisée) et de la CSP
- [ ] Mot de passe du premier admin hors des journaux : en attente du choix de l'utilisateur

## Compte rendu final

Compose essayé sur des conteneurs jetables : postgres:15 démarre, redémarre et écrit avec
les capacités réduites ; l'image de l'API démarre en lecture seule (bootstrap, migrations,
santé 200), PDF WeasyPrint et QR code produits. « Fontconfig error: No writable cache
directories » existait déjà sans lecture seule. Aucun changement visible : la police du
mobile est la police système depuis toujours.
