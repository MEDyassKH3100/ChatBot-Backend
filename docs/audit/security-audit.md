# Sécurité

Les valeurs des secrets ne figurent pas dans ce document. Les emplacements suffisent à les retrouver dans le dépôt, donc à les révoquer.

Aucune exploitation n’a été tentée. Les constats viennent de la lecture du source et de `npm audit` (voir [dependencies-audit.md](dependencies-audit.md)).

## Secrets et configuration

| Constat | Preuve | Statut |
|---|---|---|
| Adresse et mot de passe du transport mail en dur | `controller/user.controller.js:15-21` | Vérifié. Déjà dans l’historique Git |
| Secret JWT statique, le même pour signer et vérifier | `user.controller.js:347-352`, `auth.js:14` | Vérifié. La chaîne n’est pas recopiée ici |
| Pas de `.env`, pas de `.env.example` | absents à la racine | Vérifié |
| Aucun `process.env` dans le code applicatif | recherche hors `node_modules` | Vérifié |
| Pas de `.gitignore`, `node_modules/` suivi | l’index Git contient `node_modules` | Vérifié |
| Jeton JWT écrit dans les logs au login | `user.controller.js:356` | Vérifié |
| Journal du corps `forgotpassword` et du document utilisateur | `user.controller.js:430`, `attestation.controller.js:179` | Vérifié |

Le mot de passe mail doit être révoqué chez le fournisseur, pas seulement retiré du fichier. Le retirer sans révocation laisse la valeur dans Git.

## JWT

Signature : payload `{ id: user.id, role: user.role }`, `expiresIn: "1h"` (`user.controller.js:347-352`). Vérification : `jwt.verify` sans liste `algorithms` (`auth.js:14`).

Le jeton est stocké dans `user.jwtToken` puis renvoyé avec le document. Rien ne compare le jeton présenté à `jwtToken`. Vider ce champ ne révoque donc pas un jeton encore dans sa fenêtre d’une heure. Vérifié par absence de cette comparaison dans `auth.js`.

`auth.js` répond `400` si le header manque ou si la vérification jette. Pas de distinction entre expiré et falsifié.

`jws`, dépendance transitive de `jsonwebtoken` 9.0.2, est signalé par `npm audit` en sévérité haute pour une vérification HMAC incorrecte sur `jws` inférieur à 3.2.3. Correctif : phase dépendances, pas un patch local du `node_modules` versionné.

## Mots de passe

Le hash bcrypt coût 10 dans `pre("save")` couvre `register`, `addAdmin`, `resetPassword` et `banUser`, qui passent par `save()`.

`updateProfile` utilise `findByIdAndUpdate` (`user.controller.js:400-404`). Ce chemin ne déclenche pas `pre("save")`. Un champ `mdp` présent dans le corps est écrit tel quel, sous réserve du validateur. Non rejoué en base. L’appel est vérifié.

`login` compare avec `bcrypt.compare` puis renvoie l’utilisateur entier, donc le hash (`user.controller.js:357`). `getAll` fait de même sans authentification.

## Autorisation

`adminauth.js` lit `req.user.role` posé par le JWT. Il ne recharge pas l’utilisateur. Un admin rétrogradé en base garde un jeton `admin` jusqu’à l’expiration. Vérifié : `adminauth.js` fait 7 lignes et n’appelle pas `findById`.

`POST /user/admin` et `PUT /user/ban/:userId` n’utilisent que `auth`. Le contrôleur refait le test de rôle sur le même JWT.

`login` n’examine pas `isBanned` ni `isVerified`.

Les routes attestation authentifiées ne vérifient pas que `studentId` appartient à `req.user.id`, sauf `GET /my-pdfs`. Un étudiant authentifié peut lire, modifier ou supprimer une attestation dont il n’est pas l’auteur, et passer `studentId` dans `PUT`. Vérifié par l’absence de ce test dans `getAttestationById`, `updateAttestation`, `deleteAttestation`, `getAllAttestations`.

`updateProfile` copie `req.body` entier. Le corps peut contenir `role`, `isBanned`, `isVerified`, `jwtToken`. `role` est un enum légitime du schéma : la valeur `admin` passe le validateur. Vérifié par l’appel et le schéma. Non rejoué.

## Injection et validation

`filterUsers` et `filterAttestations` font `Model.find(req.query)` (`admin.controller.js:76-86`). Une query string peut porter des opérateurs Mongo. Mongoose 8.5.0 est dans la plage critique « search injection » de `npm audit`. Les deux faits sont vérifiés séparément. Leur combinaison sur une base réelle n’a pas été exécutée.

Les schémas valident l’email, le CIN, l’identifiant et la complexité du mot de passe à l’écriture. Ils ne filtrent pas les opérateurs de lecture.

## Surface HTTP

| Contrôle | État |
|---|---|
| CORS | Absent. Sans effet sur un client Flutter natif. Bloquant pour un navigateur sur une autre origine. Le client web n’est pas dans ce dépôt |
| En-têtes de durcissement | Absents. Pas de `helmet` ni d’équivalent manuel |
| Limiteur de débit | Absent sur login, inscription, OTP |
| Taille de corps | `express.json()` sans limite explicite (`index.js:21`). La limite par défaut d’Express 4 s’applique. Non mesurée |
| Fichiers statiques | `express.static('public')` sans auth (`index.js:14`) |
| Morgan `dev` | Journalise méthode, URL et statut. Avis `npm audit` : log forging sur morgan `<=1.12.0`. Version installée 1.10.0 |

OTP : `Math.floor(100000 + Math.random() * 900000)` (`user.controller.js:437`), puis `findOne({ otp })` sans email (`471-474`). L’espace fait 900 000 valeurs, l’OTP n’est pas lié à un compte dans la requête, et `Math.random` n’est pas un générateur cryptographique. `forgotPassword` répond 400 si l’email n’existe pas, ce qui permet d’énumérer les comptes. Vérifié par lecture.

`generateOTP` (lignes 11-13) n’est appelée nulle part.

## Données renvoyées

`GET /user`, la réponse de `login`, et `addAdmin` (`user.controller.js:275`) renvoient le document avec le hash. `getProfile` retire `mdp` mais pas `jwtToken` ni `otp`.

Les `catch` font souvent `res.status(400).send({ message, error })`. Le client reçoit l’objet d’erreur interne. Exemples : `attestation.controller.js:31`, `admin.controller.js:11`.
