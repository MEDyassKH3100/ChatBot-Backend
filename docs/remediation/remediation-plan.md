# Plan de correction

Phase 5.0, le 8 décembre 2026. Le diagnostic est [security-test-triage.md](security-test-triage.md). Rien dans ce fichier n’est encore appliqué. Chaque lot futur est un commit : reproduire le rouge, correctif minimal, `npm test`, `npm run test:security`. Pas de `npm audit fix`. Pas de déplacement vers `src/config/`. Les assertions de sécurité ne sont pas assouplies.

Les champs du compte restent ceux du modèle : `nom`, `prenom`, `email`, `role`. Le JSON illustratif `success` / `name` de la roadmap n’est pas le contrat.

## Contrats déjà exigés par les tests

- `GET /user` sans jeton répond 401, et le corps n’a pas de `mdp`.
- Une attestation d’un autre compte répond 403 en lecture, mise à jour, suppression et génération PDF.
- SEC-08, SEC-09, SEC-10 et SEC-11 acceptent 400, 401 ou 403.
- SEC-04 attend 400, et le corps n’est pas un tableau.

## 5.1 — Secrets

Findings : SEC-01, SEC-02, SEC-14. SEC-14 reste classé P2. Le backlog le fait partir avec SEC-02.

Fichiers : [auth.js](../../auth.js), [controller/user.controller.js](../../controller/user.controller.js).

Cause : littéral mail dans la branche hors test de `createMailTransport`. Repli JWT dans les deux `readJwtSecret`. `jwt.verify` sans `algorithms`.

Changement : hors test, `JWT_SECRET` est obligatoire et le processus refuse de démarrer s’il manque. En test, le secret reste celui de `tests/setup/env.js`. Le littéral mail sort du fichier. Les identifiants mail viennent de l’environnement. `jsonTransport` reste le transport quand `NODE_ENV` vaut `test`. `jwt.verify` nomme `algorithms: ["HS256"]`.

Comportement : les trois tests rouges de ce lot passent. Le test SEC-02 déjà vert le reste. `npm run dev` ne démarre plus sans les variables.

Tests : `SEC-01 the mail controller no longer contains a literal password`, `SEC-02 the JWT helpers no longer fall back to a hardcoded secret`, `SEC-02 rejects a token signed with a secret other than the test secret`, `SEC-14 rejects a token signed with an unexpected algorithm`, `SEC-14 jwt.verify names the algorithms it accepts`, puis `npm test`.

Risque : un poste de développement sans variables ne démarre plus. Les jetons signés avec l’ancien repli ne sont plus acceptés.

Reprise : revert du commit.

Hors dépôt : révoquer le mot de passe mail chez le fournisseur. Le retirer du fichier ne suffit pas s’il a déjà été commité. Ne pas le recopier dans un document, un `.env` d’exemple, ni un message de commit.

ICM : [jeton.md](../../map/objects/garde/jeton.md), [compte.md](../../map/objects/compte/compte.md). Contrat : le client doit envoyer un jeton signé avec le secret d’environnement, algorithme HS256.

## 5.2 — Comptes

Findings : SEC-03, SEC-05, SEC-08, SEC-10.

Fichiers : [routers/user.router.js](../../routers/user.router.js), [controller/user.controller.js](../../controller/user.controller.js).

Cause : `GET /user` n’a pas de garde et renvoie les documents. Le login renvoie le document, ignore `isBanned`, et journalise le jeton. `resetPassword` cherche l’OTP sans le compte. `forgotPassword` tire l’OTP avec `Math.random`.

Changement : `GET /user` exige un jeton et répond 401 s’il manque. La liste et la réponse de login n’ont ni `mdp`, ni `otp`, ni `jwtToken`. Le login refuse un compte `isBanned`. L’OTP de réinitialisation est lié au compte demandé. Le tirage utilise `crypto.randomInt`. Le journal de login ne contient plus le jeton.

`isVerified` n’est pas refusé. Cette règle reste une décision humaine.

Tests : les deux tests SEC-03, SEC-05, SEC-08, les deux tests SEC-10, puis `npm test`.

Risque : un client qui lisait `user.mdp` ou `user.jwtToken` dans la réponse de login doit s’arrêter au champ `token`.

Reprise : revert du commit.

ICM : [compte.md](../../map/objects/compte/compte.md).

## 5.3 — Entrées

Findings : SEC-04, SEC-06, et la partie assignation de SEC-07 (`status`, `studentId`, `pdfPath`).

Fichiers : [controller/admin.controller.js](../../controller/admin.controller.js), [controller/user.controller.js](../../controller/user.controller.js), [controller/attestation.controller.js](../../controller/attestation.controller.js).

Cause : `find(req.query)`. `findByIdAndUpdate` du profil reçoit `req.body` et saute le hook de hash. `updateAttestation` applique `req.body`.

Changement : les filtres admin ne gardent que des scalaires prévus (`role` pour les comptes, `type` pour les attestations). Une query qui contient un opérateur répond 400 et n’est pas un tableau. Le profil n’accepte que les champs permis (`nom`, `prenom`, `email`, `mdp`). Un `mdp` accepté est enregistré par `save`, donc hashé. La mise à jour d’attestation ignore `status`, `studentId` et `pdfPath`.

Tests : les deux tests SEC-04, les deux tests SEC-06, `SEC-07 an update ignores status sent in the body`, `SEC-07 an update ignores studentId sent in the body`, `SEC-07 an update ignores pdfPath sent in the body`, puis `npm test`.

Risque : un filtre admin qui envoyait un champ hors liste ne filtre plus. Le rôle ne se change plus par le profil.

Reprise : revert du commit.

ICM : [compte.md](../../map/objects/compte/compte.md), [document.md](../../map/objects/document/document.md), [compter-et-filtrer.md](../../map/processes/compter-et-filtrer.md).

## 5.4 — Propriété

Findings : le reste de SEC-07, SEC-09, SEC-11.

Fichiers : [controller/attestation.controller.js](../../controller/attestation.controller.js), [adminauth.js](../../adminauth.js) ou le contrôleur admin qui relit le rôle, [index.js](../../index.js).

Cause : liste, lecture, mise à jour, suppression et PDF ne comparent pas `studentId`. `adminauth.js` fait confiance au rôle du jeton. `express.static` sert `public/` sans garde.

Changement : un compte lit et modifie seulement ses attestations. Un admin n’y accède qu’après relecture du rôle en base. Sinon la réponse est 403. Le contrôle du PDF est placé avant `new PDFDocument()`. Un jeton admin dont le rôle en base a changé est refusé sur une route admin. `/favicon.ico` et `/public` sont refusés sans jeton.

Tests : les cinq tests SEC-07 de liste, lecture, mise à jour, suppression et PDF, SEC-09, SEC-11, puis `npm test`.

Risque : un client qui listait toutes les attestations avec un jeton `user` ne reçoit plus que les siennes, ou un 403. Les fichiers de `public/` ne sont plus publics.

Reprise : revert du commit.

ICM : [document.md](../../map/objects/document/document.md), [jeton.md](../../map/objects/garde/jeton.md). Le test positif « admin relu peut lire » n’existe pas encore. Il ne sera pas ajouté de façon à passer sans la relecture.

`POST /attestation/generate-stage-request-pdf` n’est pas appelé.

## 5.4b — PDF de réussite

Finding : API-01. Défaut de comportement, après les gardes.

Fichier : [controller/attestation.controller.js](../../controller/attestation.controller.js) `generatePDF`.

Cause : `new PDFDocument()` utilise pdf-lib comme pdfkit. `year` est une chaîne. `port` n’existe pas dans la fonction.

Changement : l’année est imprimée telle quelle. L’URL n’utilise pas une variable `port` absente. Le test nettoie tout fichier créé. Le propriétaire est déjà contrôlé par le lot 5.4.

Tests : `API-01 a string year generates a PDF whose URL does not use an absent port`, puis `npm test` et `npm run test:security`.

Risque : un PDF de test peut apparaître sous `public/` si le nettoyage manque.

Reprise : revert du commit, et suppression des PDF créés pendant l’essai.

ICM : [document.md](../../map/objects/document/document.md), [lettre.md](../../map/objects/document/lettre.md).

## 5.5 — Durcissement, plus tard

SEC-13, limiteur sur login, inscription et OTP. De nouveaux tests, puisqu’aucun n’existe.

SEC-15, CORS et Helmet, seulement si une origine de client est décidée. Aucune origine n’est confirmée.

ARCH-03, ne plus renvoyer l’objet `error`, reste distinct du 401 de SEC-03 et du 403 de SEC-07.

## 5.6 — Dépendances, lot séparé

DEP-01. Un paquet à la fois : mongoose, express, nodemailer, jws, morgan. Jamais `npm audit fix`. Les tests de comportement sont le filet. Aucune version ne change dans les lots 5.1 à 5.4b.

## 5.7 — Dette, en dernier

SEC-12, `node_modules` hors de Git, avec `npm ci` documenté. ARCH-01, découpage mail et PDF après les gardes. ARCH-02, retraits de `axios`, `twilio` et `multer`. Pas de NestJS. Pas de renommage de `mdp`.

## 5.8 — Validation

`npm test`, `npm run test:security`, `npm run test:coverage`, `npm run test:coverage:security`, `npm audit` en lecture. La suite verte reste verte. Les tests de sécurité corrigés passent. Aucun secret dans les rapports.

Le suivi vide est [remediation-progress.md](remediation-progress.md).
