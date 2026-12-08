# Rapport des tests d’intégration

Phase 4.3, le 7 décembre 2026. `npm test` : 69 tests, sortie 0, dont 38 dans `tests/integration/`. Supertest appelle l’application exportée. La base ouverte s’appelle `esprit-test`. Aucune requête n’est partie vers un serveur déjà lancé, ni vers `mongodb://localhost:27017/owner`.

Chaque test est suivi du hook `afterEach`, qui vide les collections. Le test `starts with no attestation left by the previous test` vérifie que ce nettoyage a eu lieu. La suppression d’une attestation est aussi contrôlée avant ce hook : le document n’est plus en base.

Les comptes sont fictifs, au format `prenom.nom@esprit.tn`. Le mail d’inscription et d’OTP passe par le transport JSON de test. Aucun message n’est sorti du process.

Cette suite n’appelle pas les deux routes PDF. `POST /attestation/generate-pdf/:id` est exercé par API-01 dans [security-regression-report.md](security-regression-report.md). `POST /attestation/generate-stage-request-pdf` n’est pas appelé. Les fichiers déjà dans `public/` ne sont pas ouverts.

Il n’y a pas de second modèle Document. Réclamation et demande de stage sont des valeurs de `Attestation.type`.

## Authentification

| Route | Résultat | Test |
|---|---|---|
| `POST /user` | 200, message d’inscription, compte stocké avec `isVerified` faux quand le corps ne l’envoie pas | `registers a synthetic account without leaving the test process` |
| `POST /user` | 400 si l’email existe déjà | `rejects a second registration of the same email` |
| `POST /user/login` | 200 et un jeton pour un compte vérifié et non banni | `returns a token for a verified account that is not banned` |
| `POST /user/login` | 400, `Mot de passe incorrect` | `rejects a login with the wrong password` |
| `POST /user/login` | 400, `Utilisateur non trouvé` | `rejects a login for an unknown email` |
| `GET /user/profile` | 400, `Accès refusé. Aucun token fourni.` | `rejects a missing bearer token on the profile route` |
| `GET /user/profile` | 400, `Token invalide.` | `rejects an unverifiable bearer token` |
| `GET /user/verifyemail/:token` | 200, page qui contient `vérifié`, `isVerified` devient vrai | `verifies an account from its stored token` |
| `GET /user/verifyemail/:token` | 400, page qui contient `invalide ou a expiré` | `rejects an unknown verification token` |
| `POST /user/forgotpassword` | 400, `Utilisateur non trouvé` | `answers 400 when the forgotten email is unknown` |
| `POST /user/forgotpassword` | 200, message qui contient `OTP` | `accepts a forgot-password request for a stored account` |
| `POST /user/resetpassword` | 400, `OTP invalide ou expiré` | `rejects an unknown OTP` |
| `POST /user/resetpassword` | 200, puis le nouveau mot de passe ouvre une session | `resets the password when the stored OTP is still valid` |

La connexion utilisée par cette suite est `esprit-test` (`uses the temporary database`).

## Comptes

| Route | Résultat | Test |
|---|---|---|
| `GET /user/profile` | 200, email du jeton, `mdp` absent de cette réponse | `returns the profile of the token account without the password hash` |
| `GET /user/profile` | 400, `Utilisateur non trouvé` | `answers 400 when the profile token does not match an account` |
| `PUT /user/profile` | 200, `prenom` stocké | `updates the prenom of the token account` |
| `GET /user` | 200 avec jeton, tableau qui contient le compte créé et aucun `mdp` | `lists stored accounts on GET /user` |
| `POST /user/admin` | 400 si le jeton a le rôle `user` | `refuses addAdmin when the token role is user` |
| `POST /user/admin` | 200, le nouveau compte a le rôle `admin` | `creates an admin when the token role is admin` |
| `PUT /user/ban/:userId` | 400 si le jeton a le rôle `user` | `refuses ban when the token role is user` |
| `PUT /user/ban/:userId` | 200, `isBanned` vrai | `bans an account when the token role is admin` |
| `PUT /user/ban/:userId` | 400, `Utilisateur non trouvé.` | `answers 400 when the ban target does not exist` |

`GET /user` sans jeton répond 401. Avec un jeton, la liste garde `nom`, `prenom`, `email` et `role`, et n’envoie ni `mdp`, ni `otp`, ni `jwtToken`.

## Attestations

| Route | Résultat | Test |
|---|---|---|
| `POST /attestation` | 400 sans jeton | `rejects a create call without a token` |
| `POST /attestation` | 200, `studentId` du jeton, `status` `En attente`, `type` `Reclamation`, `year` `2026/2027`, `fullName` relu sur le compte, document présent en base | `creates a reclamation for the token account with status En attente` |
| `GET /attestation/:id` | 200, `course` relu | `reads, updates and deletes that attestation` |
| `PUT /attestation/:id` | 200, `additionalDetails` stocké | même test |
| `DELETE /attestation/:id` | 200, le document n’est plus en base | même test |
| `GET /attestation/not-an-id` | 400, message de récupération | `answers 400 for a malformed attestation id` |
| `GET /attestation/:id` | 400, `Attestation non trouvée` | `answers 400 when the attestation id does not exist` |
| `GET /attestation/my-pdfs` | 200, une seule ligne, celle du jeton | `lists only the token account on my-pdfs` |
| `GET /attestation` | 200, la création de ce jeton est dans le tableau | `returns stored attestations from GET /attestation` |

Une demande de stage créée dans le test `my-pdfs` a le type `Attestation de Stage`. Elle n’apparaît pas dans la liste du premier compte.

## Administration

| Route | Résultat | Test |
|---|---|---|
| `GET /admin/total-users` | 400 si le rôle est `user` | `refuses a user token on total-users` |
| `GET /admin/total-users` | 400 sans jeton | `refuses a missing token on total-users` |
| `GET /admin/total-users` | 200, `totalUsers` 2 | `counts users, admins, reclamations and stage requests` |
| `GET /admin/total-clients` | 200, `totalClients` 3 | même test |
| `GET /admin/total-admins` | 200, `totalAdmins` 1 | même test |
| `GET /admin/total-attestations` | 200, `totalAttestations` 2 | même test |
| `GET /admin/total-reclamations` | 200, `totalReclamations` 1 | même test |
| `GET /admin/total-attestations-stage` | 200, `totalAttestationsStage` 1 | même test |
| `GET /admin/activities` | 200, tableau | `returns an activity list for an admin token` |
| `GET /admin/filter-users?role=admin` | 200, chaque ligne a le rôle `admin` | `filters users by a scalar role` |
| `GET /admin/filter-attestations?type=Reclamation` | 200, une réclamation | `filters attestations by a scalar type` |

Les filtres n’envoient pas d’opérateur. Ce cas est dans [security-regression-report.md](security-regression-report.md).

## Non exécuté

| Route | Raison |
|---|---|
| `POST /attestation/generate-pdf/:id` | le contrôleur appelle `year.getFullYear()` et une variable `port` absente |
| `POST /attestation/generate-stage-request-pdf` | écrit un PDF et pose `Validé` |

## Hors de cette phase

Les tests SEC du backlog sont dans [security-regression-report.md](security-regression-report.md). `npm run test:security` quitte 25.
