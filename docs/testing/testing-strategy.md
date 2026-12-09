# Stratégie de tests

Lecture du 7 décembre 2026, sur `test/backend-testing-infrastructure` au commit `282c9f6`. Aucun paquet installé. `package.json` et le lockfile sont inchangés. Aucun correctif de vulnérabilité.

Les règles attendues viennent de [prioritized-backlog.md](../technical-debt/prioritized-backlog.md) et de [inventory.md](../technical-debt/inventory.md). La carte des composants est [AGENTS.md](../../map/AGENTS.md). Gemini est absent : [absent.md](../architecture/absent.md). Pas de test Gemini.

## 1. État actuel

| Élément | Constat |
|---|---|
| Node.js | `v22.17.0` |
| npm | `11.8.0` |
| Modules | CommonJS. Pas de `"type": "module"`. `index.js` utilise `require`. |
| Express | `4.20.0` dans le lockfile. `package.json` demande `^4.19.2`. |
| Mongoose | `8.5.0`. Driver `mongodb` verrouillé : `6.7.0`. |
| `engines` | absent de `package.json` |
| Script `test` | affiche une erreur et quitte 1 |
| Dépendances de test | aucune. Pas de `devDependencies`. |
| Fichiers de test | aucun dans le dépôt applicatif |

`npm test` lance Mocha. Le détail des versions et de la preuve est dans [test-environment.md](test-environment.md). `npm audit fix` n’a pas été lancé.

L’import de test était bloqué. Ce n’est plus le cas :

- `index.js` appelle `app.listen` seulement quand le fichier est le point d’entrée (`index.js:28-32`), puis exporte `app`.
- `config/db.js` n’ouvre `mongodb://localhost:27017/owner` que si `NODE_ENV` n’est pas `test`. `model/user.model.js` charge ce fichier à la ligne 3. En test, cet import ne connecte pas `owner`.

L’application ne peut pas être importée par Supertest tant que `app.listen` part au chargement. Ce correctif est appliqué : voir [test-environment.md](test-environment.md).

Un document stocké = le modèle `Attestation`. Réclamation et demande de stage sont des valeurs de `type`, pas des modèles. Le compte est `User` : `model("user")` à `model/user.model.js:109`, puis l’export `mongoose.model("User")` à la ligne 111. Les tests importeront cet export. La référence `studentId` pointe vers `"User"` (`attestation.model.js:12`).

## 2. Stack retenue

Une seule stack. Jest, Vitest et le runner natif ne sont pas installés.

| Rôle | Choix |
|---|---|
| Runner | Mocha |
| Assertions | `node:assert/strict` |
| HTTP | Supertest |
| Base | `mongodb-memory-server-core`, binaire MongoDB 7.0 |
| Couverture | c8, à la phase 4.5 |
| Doublures | aucune. Pas de Sinon. |

Chai est écarté : Node 22 fournit déjà `node:assert/strict`.

## 3. Justification

Mocha exécute du CommonJS sans transform. Le dépôt est en CommonJS et le runtime mesuré est Node `v22.17.0`. La phase 4.1 n’installe une publication de Mocha que si son champ `engines` accepte `22.17.0`. Aucun numéro de Mocha n’est figé ici, parce que rien n’est installé.

Mongoose `8.5.0` parle au driver `6.7.0`. Le serveur mémoire sera un binaire 7.0. La phase 4.1 relit la table de compatibilité de ce driver avant de figer le binaire, et ne prend pas un serveur 8 tant que cette table ne le couvre pas. Le paquet `mongodb-memory-server-core` évite le postinstall du paquet principal. Le premier lancement de test peut encore télécharger le binaire.

Supertest envoie des requêtes à une application Express 4 sans ouvrir de port, à condition que `app` soit exportée et que `listen` ne parte pas à l’import. Ce n’est pas le cas aujourd’hui. Supertest n’est donc utilisable qu’après le correctif de démarrage de la phase 4.1.

Jest et Vitest ajoutent un second runtime et un transform. Le runner natif de Node 22 saurait exécuter ces fichiers, et il n’est pas retenu : le runner choisi est Mocha.

c8 enveloppe la commande Mocha et écrit un rapport. Il attend la phase 4.5. Sinon ne sert pas : les modèles et les middlewares s’exécutent contre la base mémoire. Le mail réel ne se mocke pas avec Sinon. Les routes qui appellent Nodemailer restent hors de la suite verte tant qu’un transport de test n’existe pas. Voir l’isolation.

## 4. Architecture de test

Trois suites, un seul runner.

- Unitaire : schéma, hook `pre("save")`, middlewares `auth.js` et `adminauth.js`, sans HTTP.
- Intégration : Supertest sur l’`app` exportée, données fictives, base mémoire. Cette suite doit passer.
- Sécurité : mêmes outils, oracles tirés du backlog. Cette suite s’exécute et peut échouer jusqu’à la phase 5. Elle n’est pas sautée.

Ordre de chargement, obligatoire pour ne pas toucher `owner` :

1. Mocha charge d’abord `tests/setup/env.js`. Ce fichier pose `NODE_ENV=test` de façon synchrone, avant tout `require` de modèle.
2. Le hook racine démarre le serveur mémoire, obtient son URI, refuse cette URI si elle contient la base `owner`, puis appelle `mongoose.connect` sur cet URI.
3. Ensuite seulement, un test importe `index.js` ou un modèle.

Fermeture : `after` vide les collections, déconnecte Mongoose et arrête le binaire. Un échec de hook reste un échec de suite.

### Correctif de démarrage

Appliqué. Le détail d’exécution est dans [test-environment.md](test-environment.md). Pas de changement de règle métier.

- `config/db.js` ne connecte pas quand `NODE_ENV` vaut `test`. Hors test, le comportement actuel reste : connexion à `mongodb://localhost:27017/owner`.
- Le setup de test refuse de continuer si l’URI choisie vise la base `owner`, y compris `localhost:27017/owner`.
- `index.js` appelle `app.listen` seulement quand le fichier est le point d’entrée (`require.main === module`), et exporte `app`.
- `auth.js` et la signature dans `controller/user.controller.js` exigent `JWT_SECRET`. Sans cette variable, `readJwtSecret` lève, et `npm run dev` s’arrête avant la connexion Mongo. Le setup de test pose un secret qui n’existe que dans ce setup. `jwt.verify` n’accepte que HS256.
- Les routes qui envoient un mail (`register`, `forgotpassword`, `verifyemail`) lisent `MAIL_USER` et `MAIL_PASS` hors test. Quand `NODE_ENV` vaut `test`, le transport est `jsonTransport` et n’ouvre pas de connexion sortante. Aucun mot de passe n’est recopié dans les tests ni dans ce document.

## 5. Dossiers proposés

L’arbre `src/` de la roadmap ne s’applique pas. Le serveur est à la racine : `index.js`, `controller/`, `model/`, `routers/`, `auth.js`, `adminauth.js`.

```
tests/
  setup/
    env.js
    database.js
  fixtures/
    users.fixture.js
    attestations.fixture.js
  helpers/
    test-app.js
    test-auth.js
  unit/
    models/
    middleware/
  integration/
    user/
    attestation/
    admin/
  security/
    authentication/
    authorization/
    input-validation/
    access-control/
```

`attestations.fixture.js` couvre les types `Reclamation` et `Attestation de Stage`. Il n’y a pas de fixture Document séparée. Pas de dossier Gemini. Les rapports de couverture restent hors Git. `.gitignore` ignore `coverage/`.

## 6. Matrice de scénarios

Comptes et documents fictifs, au format du schéma. Email `prenom.nom@esprit.tn`. Rôles existants seulement : `user` et `admin`. Pas d’invention de permission.

Le hook `pre("save")` de `user.model.js` (lignes 94-101) hashe `mdp` quand le champ est modifié. `findByIdAndUpdate` ne passe pas par ce hook. Les tests unitaires vérifient le hash à la création. Le test qui exige le hash et le refus de `role` sur `PUT /user/profile` est dans la suite sécurité (SEC-06), pas dans la suite verte.

### Unitaires — doivent passer

| Cible | Scénario |
|---|---|
| `User` | champs requis, email, CIN et identifiant selon `role`, enum `user` / `admin` |
| `User` | `save` stocke un hash bcrypt, pas le mot de passe saisi |
| `User` | un second `save` sans changement de `mdp` ne réécrit pas le hash |
| `Attestation` | `studentId`, `type`, `course`, `year` requis ; `year` est une chaîne (`attestation.model.js:19`) |
| `Attestation` | `status` n’accepte que `Validé`, `En attente`, `Refusé` |
| `Attestation` | `pre("save")` remplit `fullName` depuis le compte lié |
| `auth.js` | jeton absent ou illisible : réponse actuelle 400 |
| `auth.js` | jeton signé avec le secret de test : `req.user` est posé |
| `adminauth.js` | `role` autre que `admin` : réponse actuelle 400 |

### Intégration — doivent passer

Routes réelles seulement.

| Groupe | Scénario |
|---|---|
| `POST /user/login` | compte fictif vérifié et non banni : un jeton est renvoyé |
| `GET /user/profile` | le jeton de test renvoie le compte appelé |
| `POST /attestation` | `studentId` vient du jeton, `status` vaut `En attente` |
| `GET /attestation/my-pdfs` | la liste est filtrée par le compte du jeton |
| `GET /admin/total-users` | jeton `user` refusé par `adminauth` ; jeton `admin` répond |
| Base | un document écrit dans la base mémoire est relu, puis absent après nettoyage |
| Erreurs | un id mal formé suit le statut déjà renvoyé par le contrôleur |

`POST /user`, `POST /user/forgotpassword` et `GET /user/verifyemail/:token` attendent le transport de test. Ils n’entrent pas dans cette suite verte avant cela, pour ne pas envoyer de mail.

`POST /attestation/generate-pdf/:id` est couvert par API-01 dans la suite sécurité. La demande de stage n’est pas appelée. Les PDF déjà dans `public/` ne sont pas ouverts.

### Sécurité — s’exécutent, peuvent échouer

Oracle = remédiation du backlog, pas le comportement actuel. Un échec est le résultat attendu tant que le correctif n’est pas là.

| Id | Scénario | Oracle |
|---|---|---|
| SEC-01 | lecture statique du contrôleur mail | plus de littéral d’authentification. Le message d’échec ne contient pas la valeur. |
| SEC-02 | jeton signé avec autre chose que le secret de test, et repli littéral encore présent | le jeton est refusé, et le source n’a plus de secret en dur. L’échec ne reprint pas le littéral. |
| SEC-03 | `GET /user` sans jeton | 401, et aucun `mdp` |
| SEC-04 | `GET /admin/filter-users` et `filter-attestations` avec un opérateur `$` | refus. Le filtre n’est pas passé à `find`. |
| SEC-05 | `POST /user/login` | la réponse n’a ni `mdp`, ni `otp`, ni `jwtToken` |
| SEC-06 | `PUT /user/profile` avec `role` et `mdp` | le rôle ne change pas ; un mot de passe accepté est stocké hashé |
| SEC-07 | jeton du compte A sur l’attestation du compte B : `GET /`, `GET /:id`, `PUT /:id`, `DELETE /:id`, `POST /generate-pdf/:id` | 403. `status`, `studentId` et `pdfPath` venus du corps sont ignorés. |
| SEC-08 | login d’un compte `isBanned: true` | refus. Le cas `isVerified` suit la décision humaine encore ouverte. |
| SEC-09 | rôle changé en base après émission du jeton | l’ancien jeton est refusé sur une route admin |
| SEC-10 | OTP d’un autre compte sur `POST /user/resetpassword` | refus |
| SEC-16 | opérateur MongoDB dans `otp` sur `POST /user/resetpassword` | refus, hash inchangé, OTP encore stocké |
| SEC-17 | objet, tableau ou email hors format sur `login` et `forgotpassword` | 400, aucun OTP écrit |
| SEC-18 | jeton d’un autre compte sur le PDF généré | 403. Le propriétaire reçoit le fichier |
| SEC-19 | `GET /user` | un compte ne voit pas un autre. Un admin stocké voit les deux. Aucun `mdp` |
| SEC-11 | `GET` d’un fichier sous le serveur statique, sans jeton | refus |
| SEC-14 | jeton d’un algorithme non attendu | refusé par `jwt.verify` |
| API-01 | attestation dont `year` est une chaîne | génération qui n’appelle pas `getFullYear` et dont l’URL n’utilise pas `port` |

SEC-12, SEC-13, SEC-15, ARCH-01, ARCH-02, ARCH-03, API-02, API-03, DEP-01 et QUAL-01 n’ont pas de scénario dans cette première matrice. DEP-01 attend TEST-01 et ne change aucune version ici. GAP-01 n’a pas de test.

## 7. Isolation

- Base : URI du serveur mémoire uniquement. Interdiction de `mongodb://localhost:27017/owner`. Le setup lève une erreur si l’URI contient cette base, avant tout `connect`.
- Comptes : créés par les fixtures, détruits en `after`. Aucun document déjà présent dans `owner`.
- Secret JWT : valeur propre au process de test, via `JWT_SECRET`, après le correctif de démarrage. Jamais le mot de passe mail.
- Mail : avec `NODE_ENV=test`, le contrôleur construit le transport JSON. Le test `loads the JSON mail transport` vérifie cette option et l’absence d’un objet `auth`, sans l’afficher. La branche Gmail n’est pas exécutée.
- PDF : les tests n’ouvrent pas les fichiers déjà commités dans `public/`.
- Réseau : l’import de `index.js` n’appelle pas `listen`. Le garde de `tests/helpers/test-app.js` lève avant le `listen` réel. Supertest 7 ouvre ensuite `127.0.0.1` sur un port éphémère pour chaque requête, puis le ferme. Le port `3000` n’est pas pris. Pas de rejeu vers un serveur déjà lancé.
- `NODE_ENV=test` est posé par le setup, pas par une modification de l’environnement du développeur.

## 8. Régressions de sécurité

La suite sécurité est un script à part. Elle n’est pas dans le script qui doit passer.

Règles :

- chaque test appelle `it`, jamais `it.skip`, `xit` ou `describe.skip` ;
- Mocha affiche le nom du test en échec et quitte avec un code non nul ;
- pas de `--exit` utilisé pour masquer le code, pas de `|| true` dans le script ;
- le script vert (`test`, `test:unit`, `test:integration`) n’inclut pas `tests/security` ;
- un futur CI lance `test:security` et conserve le journal d’échecs. Il ne rend pas le job vert en retirant le dossier.

Un test de secret affirme un booléen. Il ne journalise pas la ligne lue, pour ne pas recopier un mot de passe ou le secret JWT dans la sortie.

## 9. Couverture

c8 `12.0.0` enveloppe Mocha. Rapport texte et HTML, sans `--check-coverage` et sans seuil. La suite verte et la suite sécurité sont deux commandes. Un chiffre de couverture ne remplace pas un échec de sécurité. Les chiffres sont dans [coverage-report.md](coverage-report.md).

Fichiers hors mesure le jour venu : `tests/`, `node_modules/`, `public/`, `templates/`. Le métier mesuré est `controller/`, `model/`, `routers/`, `auth.js`, `adminauth.js`.

## 10. Plan 4.1 à 4.5

La phase 4 est faite. La phase 5.8 valide les suites, la couverture et l’audit. Node.js reste 22.17.0. La phase 5.4b n’est pas commencée.

1. **4.1 — Environnement.** Fait. Voir [test-environment.md](test-environment.md).
2. **4.2 — Unitaires.** Fait. Voir [unit-test-report.md](unit-test-report.md). La suite `test:unit` passe.
3. **4.3 — Intégration.** Fait. Voir [integration-test-report.md](integration-test-report.md).
4. **4.4 — Sécurité.** Fait. Voir [security-regression-report.md](security-regression-report.md). `test:security` s’exécute. Les échecs restent visibles.
5. **4.5 — Couverture et revue.** Fait. Voir [coverage-report.md](coverage-report.md) et [phase-4-final-review.md](phase-4-final-review.md).

### Scripts

Présents dans `package.json`. `test:coverage` et `test:coverage:security` n’activent pas `--check-coverage`.

```
test:unit               mocha tests/unit
test:integration        mocha tests/integration
test:security           mocha tests/security
test                    mocha tests/unit tests/integration
test:coverage           c8, texte et HTML, suite verte
test:coverage:security  c8, texte et HTML, suite sécurité
```

`NODE_ENV=test` est posé dans `tests/setup/env.js`. Le 7 décembre 2026, après la revue : `npm test` 70 tests, sortie 0 ; `npm run test:security` 1 test passé, 25 en échec, sortie 25. Le détail de sécurité est [security-regression-report.md](security-regression-report.md). La revue est [phase-4-final-review.md](phase-4-final-review.md).

La phase 4.5 est faite. Les phases 5.1 à 5.8 sont faites. La phase 5.4b n’est pas commencée. Node.js reste 22.17.0.
