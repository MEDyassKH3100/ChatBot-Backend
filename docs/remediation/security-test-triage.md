# Triage des tests de sécurité

Phase 5.0, le 8 décembre 2026, sur `fix/backend-security-remediation`. Baseline : `npm test` 70 tests, sortie 0. `npm run test:security` 1 test passé, 25 en échec, sortie 25. Le journal d’exécution est [security-regression-report.md](../testing/security-regression-report.md). Les rangs viennent de [prioritized-backlog.md](../technical-debt/prioritized-backlog.md).

Aucun des 25 échecs n’est un faux échec d’environnement. Aucune assertion n’est changée dans cette phase. Les 25 échecs ne sont pas 25 failles distinctes : ils se regroupent en douze causes.

## Test déjà vert

| Test | Finding | Source | Cause | Classe |
|---|---|---|---|---|
| `SEC-02 rejects a token signed with a secret other than the test secret` | SEC-02 | `auth.js` `jwt.verify` | Un jeton signé avec une autre valeur est refusé (400), parce que les tests posent `JWT_SECRET`. | Le finding reste ouvert : le repli en dur est l’autre test SEC-02. |

## Échecs

| Test | Finding | Source | Échec observé | Cause | Classe |
|---|---|---|---|---|---|
| `SEC-01 the mail controller no longer contains a literal password` | SEC-01, P0 | `controller/user.controller.js` `createMailTransport`, branche hors test | Le scan booléen trouve encore un littéral `pass` | Identifiants mail écrits dans le fichier | Vulnérabilité |
| `SEC-02 the JWT helpers no longer fall back to a hardcoded secret` | SEC-02, P0 | `auth.js` `readJwtSecret`, `controller/user.controller.js` `readJwtSecret` | Le scan booléen trouve un `return` entre guillemets | Repli JWT dans le source | Vulnérabilité |
| `SEC-03 GET /user without a token is refused` | SEC-03, P0 | `routers/user.router.js` `GET /` sans `auth`, `getAll` lignes 340-343 | 200 au lieu de 401 | La route n’exige pas de jeton | Vulnérabilité. L’oracle 401 est déjà celui de la matrice. Le middleware actuel répond 400 : monter seulement `auth` laisserait ce test rouge. |
| `SEC-03 GET /user does not return password hashes` | SEC-03, P0 | `getAll` envoie le document complet | Le champ `mdp` est présent | Pas de DTO | Vulnérabilité |
| `SEC-04 filter-users refuses a query operator` | SEC-04, P0 | `controller/admin.controller.js` `filterUsers` lignes 74-78 | 200 et un tableau | `User.find(req.query)` | Vulnérabilité |
| `SEC-04 filter-attestations refuses a query operator` | SEC-04, P0 | `filterAttestations` lignes 83-87 | 200 et un tableau | `Attestation.find(req.query)` | Même cause que le test précédent |
| `SEC-05 login response omits the password hash, OTP and stored token` | SEC-05, P0 | `login` ligne 371 `res.json({ token, user })` | Les clés `mdp` et `jwtToken` sont présentes. `otp` est absent parce que le champ n’était pas rempli | Le document Mongoose part tel quel. Le contrôleur journalise aussi le jeton | Vulnérabilité |
| `SEC-06 profile update ignores a role sent in the body` | SEC-06, P0 | `updateProfile` lignes 407-417 | Le rôle stocké devient `admin` | `findByIdAndUpdate` reçoit `req.body` | Vulnérabilité |
| `SEC-06 an accepted profile password is stored as a hash` | SEC-06, P0 | même `findByIdAndUpdate` | La valeur stockée ne se vérifie pas comme hash bcrypt | `findByIdAndUpdate` ne passe pas par le hook `pre("save")` | Même finding |
| `SEC-07 a list does not include another account's attestation` | SEC-07, P0 | `getAllAttestations` | L’identifiant du compte B est dans la liste du compte A | `find()` sans filtre `studentId` | Vulnérabilité |
| `SEC-07 reading another account's attestation is forbidden` | SEC-07, P0 | `getAttestationById` | 200 au lieu de 403 | Pas de comparaison avec `req.user.id` | Vulnérabilité. L’oracle est 403, pas le 400 des gardes actuelles. |
| `SEC-07 updating another account's attestation is forbidden` | SEC-07, P0 | `updateAttestation` lignes 64-67 | 200, et le détail envoyé est stocké | Pas de contrôle de propriétaire, et `req.body` est appliqué | Vulnérabilité |
| `SEC-07 deleting another account's attestation is forbidden` | SEC-07, P0 | `deleteAttestation` | 200, document supprimé | Pas de contrôle de propriétaire | Vulnérabilité |
| `SEC-07 generating a PDF for another account's attestation is forbidden` | SEC-07, P0 | `generatePDF` ligne 121 | 400 au lieu de 403 | `new PDFDocument()` lève avant tout contrôle de `studentId` | Vulnérabilité d’accès. Le 400 vient du constructeur, pas d’un refus. |
| `SEC-07 an update ignores status sent in the body` | SEC-07, P0 | `updateAttestation` | Le statut devient `Validé` | `req.body` contient `status` | Assignation, même finding |
| `SEC-07 an update ignores studentId sent in the body` | SEC-07, P0 | `updateAttestation` | `studentId` devient l’autre compte | `req.body` contient `studentId` | Assignation, même finding |
| `SEC-07 an update ignores pdfPath sent in the body` | SEC-07, P0 | `updateAttestation` | Le chemin envoyé est stocké | `req.body` contient `pdfPath` | Assignation, même finding |
| `SEC-08 login refuses an account marked isBanned` | SEC-08, P1 | `login` lignes 347-371 | 200 | Aucun test de `isBanned` | Vulnérabilité |
| `SEC-09 an admin token is refused after the stored role changes` | SEC-09, P1 | `adminauth.js` lit `req.user.role` | 200 sur `GET /admin/total-users` | Le rôle du jeton n’est pas relu en base | Vulnérabilité |
| `SEC-10 an OTP from another account does not reset a password` | SEC-10, P1 | `resetPassword` lignes 485-488 | 200, et le mot de passe de l’autre compte a changé | Recherche par OTP seul, sans le compte | Vulnérabilité |
| `SEC-10 the OTP generator no longer uses Math.random` | SEC-10, P1 | `generateOTP` lignes 11-13 et `forgotPassword` ligne 451 | `Math.random` est encore dans les deux zones | L’OTP réellement stocké est celui de `forgotPassword`. `generateOTP` n’est pas appelée | Même finding |
| `SEC-11 a static file is refused without a token` | SEC-11, P1 | `index.js` lignes 14-18 | `/favicon.ico` et `/public/favicon.ico` ne sont pas refusés | `express.static` sans garde | Vulnérabilité |
| `SEC-14 rejects a token signed with an unexpected algorithm` | SEC-14, P2 | `auth.js` `jwt.verify` sans `algorithms` | `GET /user/profile` répond 200 pour un jeton HS384 | Sans liste, la bibliothèque accepte HS256, HS384 et HS512 | Vulnérabilité. Le backlog dit que le changement part avec SEC-02. Le rang reste moyen. |
| `SEC-14 jwt.verify names the algorithms it accepts` | SEC-14, P2 | `auth.js` | L’option `algorithms` est absente | Même appel `jwt.verify` | Même finding |
| `API-01 a string year generates a PDF whose URL does not use an absent port` | API-01, P1 | `generatePDF` lignes 121, 140 et 149 | 400. `getFullYear` et `port` ne sont pas atteints | `new PDFDocument()` est l’API pdf-lib, appelée comme pdfkit. Ensuite `year` est une chaîne, et `port` n’est pas défini dans cette fonction | Défaut de comportement, pas une faille d’accès |

## Ce que cette suite ne tranche pas

- SEC-08, login d’un compte `isVerified: false`. Le backlog laisse cette règle à une décision humaine. Aucun test ne l’invente.
- SEC-07, lecture par un admin dont le rôle a été relu. Un test positif passerait aujourd’hui sans prouver cette relecture.
- `POST /attestation/generate-stage-request-pdf`. L’appel écrirait un fichier sous `public/` et poserait `Validé`.
- SEC-12, SEC-13, SEC-15, ARCH-01, ARCH-02, ARCH-03, API-02, API-03, QUAL-01, GAP-01, DEP-01. Pas de test dans cette suite. DEP-01 reste un lot de dépendances séparé.

Le plan d’ordre est [remediation-plan.md](remediation-plan.md). Le suivi est [remediation-progress.md](remediation-progress.md).

## SEC-16, le 9 décembre 2026

Ce finding n’est pas dans les 25 échecs du 8 décembre. SEC-04 couvre les filtres d’admin. SEC-10 couvre l’OTP d’un autre compte. SEC-16 est l’opérateur dans le champ `otp` de `POST /user/resetpassword`.

Cause : `resetPassword` passait `otp` tel quel à `findOne`. Un corps `{ "otp": { "$gt": 0 } }` correspondait à l’entier stocké. Le mot de passe changeait et l’OTP était effacé.

Correctif : avant la requête, `otp` doit être un nombre entier de 100000 à 999999, l’intervalle de `crypto.randomInt(100000, 1000000)`. Pas de `Number()` ni de `parseInt()`. Sinon 400 `OTP invalide ou expiré`, sans écrire en base.

Fichiers : `controller/user.controller.js`, `tests/security/input-validation/otp-operator.test.js`.

Avant : le test SEC-16 échoue, sortie 1, réponse 200, hash changé. Après : le test passe, sortie 0, réponse 400. `npm test` : 70 verts, sortie 0. `npm run test:security` : 31 verts, API-01 reste rouge, sortie 1.

SEC-17, le 9 décembre 2026. `login` et `forgotPassword` n’envoient `email` à `findOne` que si c’est une chaîne `prenom.nom@esprit.tn`. Un objet, un tableau ou un autre format reçoit 400 `Utilisateur non trouvé`, sans écrire d’OTP.

SEC-18. `/public/:name` exige un jeton. `favicon.ico` est servi à ce compte. Tout autre fichier n’est servi que si `pdfPath` est ce nom de fichier et que le rôle stocké est `admin` ou que `studentId` est le compte du jeton. `pdfPath` ne contient pas le chemin du disque. Si l’enregistrement échoue, le fichier nouveau est supprimé.

SEC-19. `GET /user` ne renvoie que le compte du jeton. Un rôle `admin` relu en base reçoit toute la liste publique, sans `mdp`.

`adminauth` attrape l’erreur de `findById` et appelle `next(error)`. En production, le limiteur sépare les quatre routes dans la clé. `npm run dev` charge `.env` avec `node --env-file`.

Exception CORS : aucune origine n’est décidée. SEC-15 vérifie qu’il n’y a pas d’en-tête `Access-Control-Allow-Origin`.

Exception humaine : l’ancien mot de passe mail doit être révoqué chez le fournisseur. Ce dépôt ne le fait pas et n’ouvre pas de session SMTP.

Après ces lots : `npm test` 71 verts, sortie 0. `npm run test:security` 43 verts, sortie 0.

## API-01, le 9 décembre 2026

Cause confirmée sur le test rouge : `new PDFDocument()` appelle pdf-lib, le `catch` répond 400, et les lignes `year.getFullYear()` et `port` ne sont pas atteintes. `year` est une chaîne. `port` n’est pas déclaré dans `generatePDF`.

Correctif, dans `generatePDF` seulement : `new PDFKit()`, l’année imprimée telle quelle, l’URL `${req.protocol}://${req.get("host")}/public/...`. La demande de stage n’est pas modifiée.

Avant : API-01, sortie 1, 400. Après : sortie 0, 200. `npm test` : 70 verts, sortie 0. `npm run test:security` : 32 verts, sortie 0. Le fichier créé sous `public/` est retiré par le test. Les deux PDF de stage déjà suivis restent.
