# Rapport de couverture

Phase 4.5, le 7 décembre 2026. Outil : c8 `12.0.0`. Rapports texte et HTML. Aucun `--check-coverage`, aucun seuil. Le défaut `--lines 90` de c8 ne s’applique que si cette option est activée. Elle ne l’est pas.

Les deux commandes mesurent `controller/`, `model/`, `routers/`, `auth.js`, `adminauth.js`, `index.js` et `config/`. Elles excluent `tests/`, `public/`, `templates/` et `coverage/`.

| Commande | Suite | Sortie | Instructions | Branches | Fonctions | Lignes |
|---|---|---|---|---|---|---|
| `npm run test:coverage` | 70 tests verts | 0 | 70,27 % | 70,53 % | 92,30 % | 70,27 % |
| `npm run test:coverage:security` | 1 passé, 25 en échec | 25 | 46,59 % | 58,57 % | 56,41 % | 46,59 % |

Le second pourcentage est plus bas parce que cette commande ne rejoue pas les suites unitaire et d’intégration. Les deux chiffres restent séparés. Un pourcentage ne rend pas la suite sécurité verte.

HTML : `coverage/baseline/index.html` et `coverage/security/index.html`. Le texte du terminal tronque la colonne des lignes non couvertes. Les plages ci-dessous viennent du HTML. Ces dossiers recopient le source mesuré. Ils ne vont pas dans Git. Au 8 décembre 2026, `.gitignore` ignore `coverage/`.

## Suite verte, par fichier

| Fichier | Instructions | Branches | Fonctions | Lignes | Lignes non exécutées |
|---|---|---|---|---|---|
| `adminauth.js` | 100 | 100 | 100 | 100 | |
| `auth.js` | 96,29 | 87,50 | 100 | 96,29 | 8 |
| `index.js` | 88,23 | 50 | 100 | 88,23 | 29-32 |
| `config/db.js` | 35,71 | 50 | 100 | 35,71 | 4-12 |
| `admin.controller.js` | 80,21 | 52,63 | 100 | 80,21 | branches `catch` |
| `attestation.controller.js` | 22,70 | 58,82 | 75 | 22,70 | 28-32, 40-44, 70-93, 97-157, 161-358, 367-369 |
| `user.controller.js` | 87,42 | 69,76 | 92,30 | 87,42 | 11-13, 19-25, 34, et les `catch` |
| `attestation.model.js` | 100 | 100 | 100 | 100 | |
| `user.model.js` | 98,19 | 90,90 | 100 | 98,19 | 103-104 |
| `routers/*.js` | 100 | 100 | 100 | 100 | |

## Composants critiques encore hors exécution

La suite verte laisse entiers, ou presque :

- `generateStageRequestPDF`, lignes 161-358. Aucune suite ne l’appelle. Elle écrirait un PDF sous `public/` et poserait `Validé`.
- `generatePDF`, lignes 97-157. La suite verte ne l’appelle pas. La suite sécurité l’atteint, puis `new PDFDocument()` lève. Les lignes 149-150, `getFullYear` et `port`, restent non exécutées.
- `generateOTP`, lignes 11-13. La fonction n’est pas appelée. L’OTP réellement envoyé est tiré dans `forgotPassword`.
- Le transport Gmail, lignes 19-25, et le repli JWT de `readJwtSecret`, ligne 34 de ce contrôleur et ligne 8 de `auth.js`. Les tests posent `NODE_ENV=test` et `JWT_SECRET`, donc ces branches ne partent pas.
- `config/db.js` lignes 4-12 et `index.js` lignes 29-32. Ce sont la connexion `owner` et `listen`. Les laisser non exécutées est le garde-fou.

Les `catch` des compteurs admin et de plusieurs routes utilisateur sont aussi non exécutés. Ce sont des branches d’erreur, pas les chemins nominaux.

Les routeurs, `adminauth.js` dans la suite verte, et `attestation.model.js` sont couverts à 100 % sur les quatre mesures.

## Phase 5.8, le 8 décembre 2026

Node.js 22.17.0. Les commandes sont celles du plan, sans `--check-coverage` et sans `npm audit fix`. La mesure ajoute `mailer.js` et `public-account.js`. `ratelimit.js` n’est pas dans la liste mesurée. Le tableau du 7 décembre reste le repère de la phase 4.

| Commande | Résultat | Sortie |
|---|---|---|
| `npm test` | 70 verts | 0 |
| `npm run test:security` | 30 verts, API-01 en échec | 1 |
| `npm run test:coverage` | 70 verts. Instructions 71,72 %. Branches 69,42 %. Fonctions 95,65 %. Lignes 71,72 % | 0 |
| `npm run test:coverage:security` | 30 verts, API-01 en échec. Instructions 48,75 %. Branches 64,86 %. Fonctions 60,86 %. Lignes 48,75 % | 1 |
| `npm audit` | 9 avis : 1 critique, 3 hauts, 5 modérés. Lecture seule | 1 |

Les tests de sécurité corrigés pendant les lots 5.1 à 5.7 passent. API-01 n’a pas été corrigé : c’est le lot 5.4b. Aucun secret n’apparaît dans ces sorties.

Suite verte, fichiers mesurés le 8 décembre :

| Fichier | Instructions | Branches | Fonctions | Lignes |
|---|---|---|---|---|
| `adminauth.js` | 100 | 100 | 100 | 100 |
| `auth.js` | 94,87 | 90,90 | 100 | 94,87 |
| `public-account.js` | 100 | 100 | 100 | 100 |
| `user.controller.js` | 89,51 | 72 | 100 | 89,51 |
| `admin.controller.js` | 78,37 | 45,83 | 100 | 78,37 |
| `index.js` | 60,34 | 33,33 | 100 | 60,34 |
| `mailer.js` | 55,55 | 50 | 100 | 55,55 |
| `config/db.js` | 35,71 | 50 | 100 | 35,71 |
| `attestation.controller.js` | 30,94 | 62,16 | 81,81 | 30,94 |
| `attestation.model.js` | 100 | 100 | 100 | 100 |
| `user.model.js` | 98,19 | 90,90 | 100 | 98,19 |
| routeurs | 100 | 100 | 100 | 100 |

Les branches laissées de côté sont le transport Gmail, le secret JWT vide, la connexion `owner`, `listen`, et les deux générateurs PDF. `generateStageRequestPDF` n’est pas appelé. `generatePDF` s’arrête encore avant l’année et l’URL.

`npm audit` ne cite plus mongoose, express, nodemailer, jws ni axios. Restent `tar` (critique, installation de bcrypt), `@mapbox/node-pre-gyp`, `brace-expansion`, `minimatch`, et les outils de test `c8`, `mocha`, `glob`, `rimraf`, `test-exclude`. Ce ne sont pas des chemins de requête.
