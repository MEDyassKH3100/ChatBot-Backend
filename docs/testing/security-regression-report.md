# Rapport des régressions de sécurité

Phase 4.4, le 7 décembre 2026. Source des oracles : [prioritized-backlog.md](../technical-debt/prioritized-backlog.md) et la matrice de [testing-strategy.md](testing-strategy.md). Aucun correctif n’est dans ce changement.

`npm run test:security` : 1 test passé, 25 en échec, sortie 25. `npm test`, après l’ajout du contrôle de transport JSON : 70 tests, sortie 0. Le script vert reste `mocha tests/unit tests/integration`. Il n’inclut pas `tests/security`. Aucun `it.skip`, `xit` ou `describe.skip`.

Les comptes sont fictifs. La suite utilise le même serveur mémoire que la suite verte (`esprit-test`). Les fichiers déjà dans `public/` n’ont pas été ouverts. Après la suite, ce dossier contient toujours `favicon.ico` et les deux PDF de stage déjà présents. `generate-pdf` n’a pas créé de fichier : le constructeur PDF lève avant le flux d’écriture.

Les assertions de secret comparent un booléen. Le journal d’échec ne contient pas le mot de passe mail ni le repli JWT.

## Tests passés

| Id | Test | Constat |
|---|---|---|
| SEC-02 | `SEC-02 rejects a token signed with a secret other than the test secret` | `GET /user/profile` avec un jeton signé par une autre valeur répond 400. |

Le second test SEC-02, sur le repli en dur, échoue. Le passage ci-dessus ne ferme pas le finding.

## Tests en échec

| Id | Test | Attendu | Obtenu |
|---|---|---|---|
| SEC-01 | `SEC-01 the mail controller no longer contains a literal password` | plus de littéral `pass` | le contrôleur mail en contient encore |
| SEC-02 | `SEC-02 the JWT helpers no longer fall back to a hardcoded secret` | plus de repli entre guillemets dans `readJwtSecret` | `auth.js` et `controller/user.controller.js` en ont encore un |
| SEC-03 | `SEC-03 GET /user without a token is refused` | 401, et aucun `mdp` | 200 |
| SEC-03 | `SEC-03 GET /user does not return password hashes` | la liste n’a pas de champ `mdp` | le champ est présent |
| SEC-04 | `SEC-04 filter-users refuses a query operator` | 400, corps qui n’est pas un tableau | 200 et un tableau |
| SEC-04 | `SEC-04 filter-attestations refuses a query operator` | 400, corps qui n’est pas un tableau | 200 et un tableau |
| SEC-05 | `SEC-05 login response omits the password hash, OTP and stored token` | `user` sans `mdp`, `otp`, `jwtToken` | `mdp` et `jwtToken` sont présents. `otp` est absent de cet objet, le champ n’était pas rempli |
| SEC-06 | `SEC-06 profile update ignores a role sent in the body` | le rôle stocké reste `user` | le rôle stocké devient `admin` |
| SEC-06 | `SEC-06 an accepted profile password is stored as a hash` | le mot de passe accepté se vérifie comme hash bcrypt | la valeur stockée ne se vérifie pas ainsi |
| SEC-07 | `SEC-07 a list does not include another account's attestation` | l’identifiant du compte B est absent de la liste du compte A | il est présent |
| SEC-07 | `SEC-07 reading another account's attestation is forbidden` | 403 | 200 |
| SEC-07 | `SEC-07 updating another account's attestation is forbidden` | 403, et le document inchangé | 200, le détail envoyé est stocké |
| SEC-07 | `SEC-07 deleting another account's attestation is forbidden` | 403, document encore en base | 200, document supprimé |
| SEC-07 | `SEC-07 generating a PDF for another account's attestation is forbidden` | 403 | 400. `new PDFDocument()` lève avant tout contrôle de `studentId` |
| SEC-07 | `SEC-07 an update ignores status sent in the body` | le statut reste `En attente` | le statut devient `Validé` |
| SEC-07 | `SEC-07 an update ignores studentId sent in the body` | `studentId` reste le compte du jeton | `studentId` devient l’autre compte |
| SEC-07 | `SEC-07 an update ignores pdfPath sent in the body` | `pdfPath` reste vide | le chemin envoyé est stocké |
| SEC-08 | `SEC-08 login refuses an account marked isBanned` | 400, 401 ou 403 | 200 |
| SEC-09 | `SEC-09 an admin token is refused after the stored role changes` | 400, 401 ou 403 sur `GET /admin/total-users` | 200 |
| SEC-10 | `SEC-10 an OTP from another account does not reset a password` | refus, et le mot de passe de l’autre compte inchangé | 200, et ce mot de passe a changé |
| SEC-10 | `SEC-10 the OTP generator no longer uses Math.random` | `generateOTP` sans `Math.random` | `Math.random` est encore dans la fonction |
| SEC-11 | `SEC-11 a static file is refused without a token` | 400, 401 ou 403 sur `/favicon.ico` et `/public/favicon.ico` | les deux réponses sont hors de ces trois codes |
| SEC-14 | `SEC-14 rejects a token signed with an unexpected algorithm` | refus d’un jeton HS384 | `GET /user/profile` répond 200. Sans option `algorithms`, `jsonwebtoken` accepte HS256, HS384 et HS512 |
| SEC-14 | `SEC-14 jwt.verify names the algorithms it accepts` | `jwt.verify` dans `auth.js` nomme `algorithms` | l’option est absente |
| API-01 | `API-01 a string year generates a PDF whose URL does not use an absent port` | 200, et l’URL ne contient pas `undefined` | 400. `year.getFullYear` et `port` ne sont pas atteints |

SEC-03 suit le 401 écrit dans la matrice. SEC-07 suit le 403 de la même matrice. SEC-08, SEC-09, SEC-10 et SEC-11 acceptent 400, 401 ou 403 : la matrice dit « refus », et les gardes actuelles répondent 400. SEC-04 attend 400, le code d’erreur déjà utilisé par ces deux filtres.

SEC-14 est classé P2 dans le backlog. Il est dans cette suite parce que la matrice et la priorité JWT le nomment. Les deux tests échouent.

## Scénarios non vérifiés

- SEC-08, règle `isVerified` au login. Le backlog la laisse à une décision humaine. Aucun test ne l’invente.
- SEC-07, lecture par un admin dont le rôle est relu en base. Un test positif passerait aujourd’hui sans prouver cette relecture.
- `POST /attestation/generate-stage-request-pdf`. L’appel écrirait un PDF sous `public/` et passerait le statut à `Validé`. SEC-11 couvre la lecture statique sans jeton, sur `favicon.ico` seulement.
- API-01, lignes `attestation.controller.js` sur `getFullYear` et `port`. Le test échoue plus tôt, au constructeur PDF.
- DEP-01. Le rang reste haute. La matrice ne lui donne pas de scénario tant que les tests de comportement ne sont pas le support d’une montée de version. Aucune version n’a été changée.
- SEC-12, SEC-13, SEC-15, ARCH-01, ARCH-02, ARCH-03, API-02, API-03, QUAL-01 et GAP-01. La matrice de la phase 4.4 ne leur donne pas de scénario.

La phase 4.5 est dans [phase-4-final-review.md](phase-4-final-review.md). La phase 5 n’est pas commencée.
