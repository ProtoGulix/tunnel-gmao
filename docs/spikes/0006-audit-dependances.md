# Spike 0006. Audit des dépendances

Date : 2026-12-19. Auteur : agent principal. Outils : `pip-audit` (venv jetable, hors du
dépôt), `npm audit`, `npm outdated`, `pip index versions`. Fiche : INS-04.

## 1. Corrigé sans montée majeure (branche chore/deps-securite)

| Paquet | Avant | Après | Motif |
| --- | --- | --- | --- |
| PyJWT | 2.10.1 | 2.15.1 | 17 avis (Tunnel n'utilise ni JWKS ni clés asymétriques : exposition faible) |
| Pillow | 12.0.0 | 12.3.0 | ~40 avis corrigés en 12.x (Pillow n'ouvre que le logo du QR code) |
| python-dotenv | 1.0.0 | 1.2.4 | liens symboliques suivis par `set_key` (non utilisé) |
| psycopg2-binary | 2.9.11 | 2.9.13 | correctifs |
| fastapi | 0.109.0 | 0.109.1 | ReDoS du formulaire multipart |
| web, mobile | | `npm audit fix` | sans montée majeure ; web : 0 vulnérabilité dans ce qui part au navigateur |

Dépendances directes inchangées (package.json identiques). Dans l'outillage de build, des
dépendances transitives changent de version majeure (mobile : chaîne workbox de
vite-plugin-pwa, @rollup/plugin-terser 1.x, serialize-javascript 7 ; web : minimatch 11). Build
mobile contrôlé : `sw.js` et `workbox-*.js` produits.

## 2. Restant, montée majeure, à décider

Par ordre de priorité :

1. **Fait (INS-05)** : FastAPI 0.136.3 (dernière avant le changement des routeurs inclus), Starlette 1.11.2, python-multipart 0.0.37, uvicorn 0.58.0. Proposition initiale : **FastAPI 0.109 → 0.16x, Starlette 0.35 → 1.x, python-multipart 0.0.9 → 0.0.3x, uvicorn.**
   7 avis Starlette et 7 python-multipart (déni de service sur formulaires et fichiers
   envoyés : import CSV des demandes d'achat, utilisateur connecté). Le plus utile. Risque :
   deux ans d'écart, changements de comportement (middlewares, réponses d'erreur, lifespan).
   Tests d'intégration à l'appui, pas de réécriture attendue.
2. **Fait (INS-06)** : WeasyPrint 70.0, fiche PDF identique au pixel. Proposition initiale : **WeasyPrint 66 → 70.** 4 avis (contournement de la protection SSRF de `url_fetcher`,
   injection CSS). Les fiches PDF sont rendues depuis nos gabarits, avec des textes saisis
   par les utilisateurs : exposition modérée. Contrôle visuel des PDF nécessaire.
3. **Pillow 12 → 13.** ~20 avis de plus ; exposition faible (aucune image envoyée par un
   utilisateur n'est ouverte).
4. **Fait pour react-router (INS-07)** : react-router-dom 7.18.8 sur le mobile. Proposition initiale : **Mobile : react-router 6 → 7** (redirection ouverte par `\` dans `<Link>`, part au
   navigateur), **vite 5 → 8**, `@vitejs/plugin-react`, `vite-plugin-pwa` (serveur de dev
   seulement : la production sert des fichiers statiques). Le web est déjà en react-router 7.
5. **Outillage** sans effet en production : eslint 10, vite 8 et vite-plugin-pwa 2 côté web,
   vitepress (guide, aucun correctif publié), Tailwind 4 et React 19 sur le mobile (aucun avis).

## 3. NON VÉRIFIÉ

Avis lus dans les bases d'avis (PyPI, GitHub), pas reproduits. Image Docker `python:3.12-slim`
et `postgres:15` non scannées (pas d'outil d'analyse d'image installé).
