# Environnement de test

Phase 4.1, le 7 décembre 2026, sur `test/backend-testing-infrastructure`. La décision reste [testing-strategy.md](testing-strategy.md). La checklist est [2026-12-07-testing-environment.md](../superpowers/plans/2026-12-07-testing-environment.md). Les unitaires sont dans [unit-test-report.md](unit-test-report.md). L’API est dans [integration-test-report.md](integration-test-report.md). Les régressions de sécurité sont dans [security-regression-report.md](security-regression-report.md). La couverture est dans [coverage-report.md](coverage-report.md). La revue est dans [phase-4-final-review.md](phase-4-final-review.md). Les phases 5.1 à 5.8 sont faites. La phase 5.4b n’est pas commencée. Node.js reste 22.17.0. `npm ci` installe depuis le lockfile. `node_modules/` n’est pas versionné.

## Versions

| Outil | Version | `engines` | Node `v22.17.0` |
|---|---|---|---|
| Mocha | 12.0.3 | `^20.19.0 \|\| >=22.12.0` | accepté |
| Supertest | 7.3.2 | `>=14.18.0` | accepté |
| mongodb-memory-server-core | 11.4.0 | `>=20.19.0` | accepté |
| `node:assert/strict` | fourni par Node | | |
| Mongoose | 8.5.0, inchangé | | |
| Driver `mongodb` | 6.7.0, inchangé | | |
| Binaire MongoDB | 7.0.14 | | |

Chai, Jest, Vitest et Sinon ne sont pas installés. c8 `12.0.0` est une devDependency depuis la phase 4.5. `npm audit fix` n’a pas été lancé. Les dépendances directes de production n’ont pas bougé : Mongoose `8.5.0`, Express `4.20.0`, driver `mongodb` `6.7.0`, Nodemailer `6.9.15`, jsonwebtoken `9.0.2`.

`npm install` a quand même avancé douze paquets transitifs déjà verrouillés, parce que npm 11 recalcule l’arbre : `@mongodb-js/saslprep` `1.1.7` vers `1.6.3`, `es-define-property` `1.0.0` vers `1.0.1`, `follow-redirects` `1.15.9` vers `1.16.3`, `form-data` `4.0.0` vers `4.0.6`, `get-intrinsic` `1.2.4` vers `1.3.0`, `gopd` `1.0.1` vers `1.2.0`, `has-symbols` `1.0.3` vers `1.1.0`, `hasown` `2.0.2` vers `2.0.4`, `object-inspect` `1.13.2` vers `1.14.0`, `semver` `7.6.2` vers `7.8.6`, `side-channel` `1.0.6` vers `1.1.1`, `tslib` `2.7.0` vers `2.9.1`. `has-proto` `1.0.3` a disparu. Ce n’est pas un correctif d’avis. Le paquet `mongodb-memory-server-core` embarque son propre driver `mongodb` `7.5.0`, isolé sous son dossier. L’application charge toujours le driver `6.7.0`.

## Démarrage

- `config/db.js` n’appelle `mongoose.connect` que si `NODE_ENV` n’est pas `test`. Hors test, l’URI reste `mongodb://localhost:27017/owner`.
- `index.js` appelle `app.listen` seulement quand le fichier est le point d’entrée, et exporte `app` (`index.js:39-43`). Quand ce fichier est le point d’entrée, il exige `JWT_SECRET`, `MAIL_USER` et `MAIL_PASS` avant `config/db.js`.
- `auth.js` et `controller/user.controller.js` exigent `JWT_SECRET`. Sans elle, `readJwtSecret` lève. `jwt.verify` nomme `algorithms: ["HS256"]`.
- En `NODE_ENV=test`, le transport mail est `jsonTransport`. Hors test, le transport Gmail lit `MAIL_USER` et `MAIL_PASS`. Le mot de passe n’est pas recopié ici.

`tests/setup/env.js` pose `NODE_ENV=test` et `JWT_SECRET=test-only-jwt-secret` avant tout chargement de modèle. Ce secret n’est pas celui du fichier source.

## Base isolée

`tests/setup/database.js` démarre le binaire 7.0.14, base `esprit-test`. `assertIsolatedUri` refuse une URI dont le nom de base est `owner`, qui contient `/owner`, ou dont le port est `27017`. Après connexion, le hook refuse aussi un serveur dont `buildInfo.version` ne commence pas par `7.0.`.

`tests/setup/hooks.js` vide les collections après chaque test, déconnecte Mongoose et arrête le binaire à la fin. Un échec de ce hook fait échouer la suite.

Le premier lancement télécharge le binaire (environ 65 Mo) dans le cache utilisateur. Il n’est pas dans Git.

## Commandes

```
npm test
npm run test:unit
npm run test:integration
npm run test:security
```

`.mocharc.js` charge `tests/setup/env.js` puis `tests/setup/hooks.js`. Il n’y a pas de `--exit` ni de `|| true`.

## Preuve

Le premier passage de la phase 4.1 a fait passer 5 tests. Le refus de `mongodb://localhost:27017/owner` et du port `27017`, et le nom `esprit-test`, sont toujours dans `tests/unit/harness.test.js`. Le 7 décembre 2026 au soir, `npm test` fait passer 70 tests, sortie 0. Le détail est [phase-4-final-review.md](phase-4-final-review.md).

Un import direct avec `NODE_ENV=test` a affiché `import-ok` : `listen` n’a pas été appelé, et `mongoose.connection.readyState` est resté `0` tant que le serveur mémoire n’était pas démarré.

`npm run test:security` exécute `tests/security` et quitte 25 : 1 test passé, 25 en échec. Le journal est [security-regression-report.md](security-regression-report.md). Rien n’est marqué `skip`.

## Hors de cette phase

Les schémas, l’API et les régressions SEC ont leurs rapports. c8 est installé. Voir [coverage-report.md](coverage-report.md).
