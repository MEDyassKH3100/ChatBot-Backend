# Revue finale de la phase 4

7 décembre 2026, branche `test/backend-testing-infrastructure`, commit de tête `282c9f6`. Le travail de test est dans l’arbre de travail, pas dans ce commit. Aucun correctif de finding SEC n’est appliqué. La phase 5 n’est pas commencée.

Les chiffres ci-dessous viennent des commandes relancées après la revue de code, le même soir.

## Tests passés

| Commande | Résultat |
|---|---|
| `npm run test:unit` | 32 tests, sortie 0. Deux passages de suite, même décompte. |
| `npm run test:integration` | 38 tests, sortie 0. |
| `npm test` | 70 tests, sortie 0. |
| `npm run test:coverage` | 70 tests, sortie 0, puis le rapport c8. |

Le test passé de la suite sécurité est `SEC-02 rejects a token signed with a secret other than the test secret`. Le second test SEC-02, sur le repli en dur, échoue. Le finding reste ouvert.

Aucun test n’est sauté. La recherche de `it.skip`, `xit` et `describe.skip` dans `tests/` est vide. Mocha n’a affiché aucun `pending`.

## Tests de sécurité en échec

`npm run test:security` : 1 passé, 25 en échec, sortie 25. `npm run test:coverage:security` quitte aussi 25, après avoir écrit son rapport. Les 25 titres sont les mêmes qu’avant la revue :

SEC-01, SEC-02 (repli), SEC-03 (deux tests), SEC-04 (deux tests), SEC-05, SEC-06 (deux tests), SEC-07 (huit tests), SEC-08, SEC-09, SEC-10 (deux tests), SEC-11, SEC-14 (deux tests), API-01.

Le détail de chaque oracle est [security-regression-report.md](security-regression-report.md). Ces échecs restent visibles. Ils n’ont pas été corrigés.

## Tests non exécutés

Ce ne sont pas des tests sautés. Le code n’est pas atteint.

- `generateStageRequestPDF` (`attestation.controller.js` 161-358). L’appel écrirait un PDF sous `public/` et poserait le statut `Validé`.
- Dans `generatePDF`, `year.getFullYear` et l’URL qui utilise `port` (lignes 140 et 149). La suite sécurité entre dans la fonction, puis `new PDFDocument()` lève. Les lignes 149-150 restent non exécutées.
- `generateOTP` (lignes 11-13). L’OTP stocké par `forgotPassword` est un autre `Math.random`.
- La branche Gmail du transport (lignes 19-25) et le repli JWT quand `JWT_SECRET` est absent (`auth.js:8`, et la même fonction dans le contrôleur utilisateur).
- `mongoose.connect` vers `owner` (`config/db.js` 4-12) et `app.listen` (`index.js` 29-32).
- Les branches `catch` des compteurs admin et de plusieurs routes utilisateur.
- SEC-08 pour `isVerified`, la lecture admin d’une attestation après relecture du rôle, DEP-01, et les findings sans scénario dans la matrice : SEC-12, SEC-13, SEC-15, ARCH-01, ARCH-02, ARCH-03, API-02, API-03, QUAL-01, GAP-01.

## Couverture

c8 `12.0.0`. Pas de seuil. Le tableau et les plages sont dans [coverage-report.md](coverage-report.md).

Suite verte : 70,27 % d’instructions, 70,53 % de branches, 92,30 % de fonctions, 70,27 % de lignes. Suite sécurité seule : 46,59 %, 58,57 %, 56,41 %, 46,59 %. Le second chiffre ne fusionne pas avec le premier.

Les routeurs, `attestation.model.js` et `adminauth.js` (suite verte) sont à 100 % sur les quatre mesures. Le fichier le plus bas du métier est `attestation.controller.js`, 22,70 % d’instructions dans la suite verte, à cause des deux générateurs PDF.

## Flaky tests et fuites

Avant les trois resserrements de la revue, deux passages complets ont donné les mêmes décomptes : unitaire 31, intégration 38, sécurité 1 et 25, avec les mêmes 25 titres. Après l’ajout du test de transport, l’unitaire a été relancé deux fois : 32 et 32. Rien n’a clignoté sur ces répétitions. Ce n’est pas une campagne longue.

`public/` contient, avant et après, `favicon.ico` et les deux PDF de stage déjà présents. Aucun fichier nouveau.

`lsof` montre `mongod` pid `17167` sur `127.0.0.1:27017` avant les suites et le même pid après. Ce processus était déjà là. Aucun second `mongod` n’apparaît, et rien n’écoute sur le port `3000` après les suites. Le serveur mémoire est arrêté par `tests/setup/database.js`.

## Isolation de la base

`tests/unit/harness.test.js` refuse `mongodb://localhost:27017/owner` et tout port `27017`, puis vérifie que la connexion ouverte s’appelle `esprit-test` et que son port n’est pas `27017`. La couverture laisse `config/db.js` lignes 4-12 non exécutées : c’est l’appel vers `owner`. Les journaux des suites ne contiennent ni `ECONNREFUSED`, ni `Server Listening`.

## Services de production

`loads the JSON mail transport` recharge le contrôleur utilisateur et vérifie deux booléens : le transport créé a `jsonTransport`, et il n’a pas d’objet `auth`. Le test passe. Les lignes 19-25 du contrôleur, la branche Gmail, restent non exécutées. Les journaux ne contiennent pas `smtp`.

`axios` et `twilio` sont dans `package.json` et ne sont requis par aucun fichier applicatif. Aucune suite ne les appelle.

Supertest 7 lie `127.0.0.1` sur un port éphémère le temps d’une requête, puis le ferme. L’import de l’application ne le fait pas : `tests/helpers/test-app.js` remplace `listen` et lève avant l’appel réel.

## Scripts et documentation

| Script | Rôle |
|---|---|
| `test` | unitaire + intégration. Doit passer. |
| `test:unit` | `tests/unit` |
| `test:integration` | `tests/integration` |
| `test:security` | `tests/security`. Peut échouer. |
| `test:coverage` | c8 autour de la suite verte, texte et HTML dans `coverage/baseline` |
| `test:coverage:security` | c8 autour de la suite sécurité, texte et HTML dans `coverage/security` |

`docs/testing/testing-strategy.md`, `test-environment.md`, et les trois rapports de suites décrivent ces commandes.

## Audit des dépendances

`npm audit fix` n’a pas été lancé. Versions directes inchangées : mongoose `8.5.0`, express `4.20.0`, mongodb `6.7.0`, nodemailer `6.9.15`, jsonwebtoken `9.0.2`, jws `3.2.2`.

Phase 3, les 6 et 7 décembre, sans installation : 281 dépendances de production, 0 de développement, 4 critiques, 10 hautes, 5 modérées, 4 basses, total 23. Les critiques nommées alors incluaient mongoose, `form-data`, `proxy-addr` et `tar`.

Ce soir, `npm audit --json`, sortie 1 :

| Périmètre | Prod | Dev | Critiques | Hautes | Modérées | Basses | Total |
|---|---|---|---|---|---|---|---|
| Phase 3 | 281 | 0 | 4 | 10 | 5 | 4 | 23 |
| Arbre actuel | 290 | 138 | 3 | 10 | 7 | 4 | 24 |
| `npm audit --omit=dev` | 290 | 138 comptés, avis de prod seuls | 3 | 10 | 4 | 4 | 21 |

Critiques de production maintenant : mongoose, `proxy-addr`, `tar`. `form-data` `4.0.6` n’a plus d’avis. Cette version est arrivée avec le recalcul du lockfile lors de l’installation des outils de test, pas avec `npm audit fix`. Les trois avis modérés de plus dans le total 24 viennent des devDependencies. express, nodemailer, jws, axios et body-parser restent hauts. DEP-01 n’est pas traité.

## Revue de code

Lecture seule de l’arbre de travail, hors `node_modules`. Aucun défaut critique. Quatre points importants ont été traités dans cette phase :

- la documentation citait encore une phase 4.5 non commencée et une suite sécurité vide ;
- `tests/helpers/test-app.js` appelait le vrai `listen` avant de lever ;
- rien ne verrouillait le transport JSON ;
- le contrôle SEC-10 de `Math.random` ne lisait que `generateOTP`, jamais appelé, et passait si cette fonction disparaissait alors que `forgotPassword` tire encore l’OTP ainsi.

Le port éphémère de Supertest est noté ici comme limite d’infrastructure. Remplacer Supertest n’est pas fait. Les assertions mineures (statut HTTP ignoré sur trois mises à jour SEC-07, booléen unique pour l’OTP croisé, smoke peu strict) restent pour plus tard. Aucun `.gitignore` n’est ajouté.

## Limites d’infrastructure

- Un `mongod` local écoute déjà sur le port `27017`. Les tests refusent ce port avant `connect`. Ils ne prouvent pas, par capture réseau, qu’aucun paquet n’a touché ce processus. Ils prouvent le refus d’URI, le nom `esprit-test`, et le pid inchangé.
- Supertest ouvre un port de bouclage éphémère par requête.
- Deux répétitions ne suffisent pas à conclure qu’aucun test n’est flaky.
- Le HTML de couverture embarque le source. Il reste hors Git seulement par décision, tant que SEC-12 n’a pas de `.gitignore`.
- L’audit npm dépend de la base d’avis du jour. Le décompte n’est pas une preuve d’intrusion.
