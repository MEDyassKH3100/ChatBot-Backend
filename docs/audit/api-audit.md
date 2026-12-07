# API

Chaque ligne ci-dessous est lue dans les routeurs. Les contrôleurs n’ont pas été appelés pendant cet audit. « Auth » veut dire le middleware `auth.js`. « Admin » veut dire `auth` puis `adminauth.js`.

## `/user`

Monté dans `index.js:25`. Déclarations : `routers/user.router.js`.

| Méthode | Chemin | Garde | Contrôleur | Effet lu dans le code |
|---|---|---|---|---|
| POST | `/user` | aucune | `register` | Crée un utilisateur depuis `req.body`, envoie un mail de vérification |
| GET | `/user` | aucune | `getAll` | `UserModel.find()` puis JSON de tous les documents |
| POST | `/user/admin` | auth | `addAdmin` | Le contrôleur revérifie `req.user.role === "admin"`, crée un compte `role: "admin"` |
| PUT | `/user/ban/:userId` | auth | `banUser` | Même revérification de rôle, pose `isBanned: true`. Pas de débannissement |
| POST | `/user/login` | aucune | `login` | Compare bcrypt, signe un JWT 1 h, sauve `jwtToken`, renvoie `{ token, user }` |
| GET | `/user/profile` | auth | `getProfile` | `findById`, exclut `mdp` |
| PUT | `/user/profile` | auth | `updateProfile` | `findByIdAndUpdate` avec tout `req.body` |
| POST | `/user/forgotpassword` | aucune | `forgotPassword` | OTP 6 chiffres, mail, répond 400 si l’email est inconnu |
| POST | `/user/resetpassword` | aucune | `resetPassword` | Cherche l’utilisateur par OTP seul, remplace `mdp` |
| GET | `/user/verifyemail/:token` | aucune | `verifyEmail` | HTML. Le lien « Se connecter » pointe vers `http://localhost:3000/login`, route qui n’existe pas |

`POST /user/admin` et `PUT /user/ban/:userId` ne passent pas par `adminauth.js`. Le rôle est relu dans le contrôleur, depuis le JWT, pas depuis Mongo.

## `/attestation`

Monté dans `index.js:26`. Déclarations : `routers/attestation.route.js`. Toutes les routes ont `auth`. Aucune n’a `adminauth`. Aucune ne compare `studentId` à `req.user.id`, sauf `GET /my-pdfs`.

| Méthode | Chemin | Contrôleur | Effet lu |
|---|---|---|---|
| GET | `/attestation/my-pdfs` | `getUserPDFs` | Attestations du `studentId` du JWT, champs `pdfPath`, `type`, `dateIssued` |
| POST | `/attestation` | `createAttestation` | `type` défaut `Reclamation`, `status` `En attente` |
| GET | `/attestation` | `getAllAttestations` | Tous les documents |
| GET | `/attestation/:id` | `getAttestationById` | Un document, sans contrôle de propriétaire |
| PUT | `/attestation/:id` | `updateAttestation` | `findByIdAndUpdate` avec tout `req.body` |
| DELETE | `/attestation/:id` | `deleteAttestation` | Suppression par id |
| POST | `/attestation/generate-pdf/:id` | `generatePDF` | PDFKit « Attestation de Réussite » |
| POST | `/attestation/generate-stage-request-pdf` | `generateStageRequestPDF` | pdf-lib sur `templates/attestation.pdf`, statut enregistré `Validé` |

L’ordre des routes place `/my-pdfs` avant `/:id`. Express ne prend donc pas `my-pdfs` pour un id. Vérifié par l’ordre dans `attestation.route.js`.

## `/admin`

Monté dans `index.js:27`. Toutes les routes : `auth`, puis `adminauth`.

| Méthode | Chemin | Contrôleur | Requête lue |
|---|---|---|---|
| GET | `/admin/total-users` | `getTotalUsers` | `countDocuments({ role: "user" })` |
| GET | `/admin/total-clients` | `getTotalClient` | `countDocuments()` sans filtre de rôle |
| GET | `/admin/total-admins` | `getTotalAdmins` | `countDocuments({ role: "admin" })` |
| GET | `/admin/total-attestations` | `getTotalAttestations` | `countDocuments()` |
| GET | `/admin/total-reclamations` | `getTotalReclamations` | `type: "Reclamation"` |
| GET | `/admin/total-attestations-stage` | `getTotalAttestationStage` | `type: "Attestation de Stage"` |
| GET | `/admin/activities` | `getUserActivities` | projection `name` et `activityLogs` |
| GET | `/admin/filter-users` | `filterUsers` | `User.find(req.query)` |
| GET | `/admin/filter-attestations` | `filterAttestations` | `Attestation.find(req.query)` |

Les noms `total-users` et `total-clients` ne comptent pas la même chose. `total-clients` compte tous les documents du modèle. Le message d’erreur de `getTotalUsers` parle du « nombre d’administrateurs » (`admin.controller.js:30`). Vérifié par lecture.

## Corps de réponse et statuts

Les succès sont en `200`, y compris les créations (`register`, `createAttestation`). Il n’y a pas de `201`. Les absences sont en `400`, pas en `404`. Les refus d’auth sont en `400`, pas en `401` ou `403` (`auth.js:10` et `18`, `adminauth.js:3`).

`login` renvoie le document Mongoose complet. `getProfile` retire `mdp` mais pas `jwtToken`, `otp`, ni `verificationToken`. `getAll` ne retire rien.

## Défauts de génération PDF

`generatePDF` (`attestation.controller.js:140`) appelle `attestation.year.getFullYear()`. Le schéma déclare `year` comme `String` (`attestation.model.js:19`). Sur un document conforme au schéma, cet appel lève une exception avant la réponse. La ligne 149 construit une URL avec la variable `port`, qui n’est déclarée ni dans cette fonction ni importée. Ce second défaut n’est atteint que si la ligne 140 ne jette pas. Les deux sont lus dans le source. Aucun PDF n’a été généré pendant l’audit.

`generateStageRequestPDF` écrit le fichier sous `public/`, enregistre `status: "Validé"` sans passage admin, et renvoie le fichier en téléchargement. `index.js:14` sert `public/` sans authentification. Le nom de fichier contient `Date.now()`.

`createAttestation` compose `fullName` avec `req.user.prenom` et `req.user.nom` (`attestation.controller.js:17`). Le JWT ne contient que `id` et `role` (`user.controller.js:348`). Le hook `pre("save")` du modèle réécrit ensuite `fullName` depuis l’utilisateur en base (`attestation.model.js:33-38`). Le nom issu du body de la demande de stage est donc écrasé à l’enregistrement. Vérifié par lecture des deux fichiers. Non rejoué en base.

## Gemini

Recherche dans les `require` applicatifs : express, mongoose, bcrypt, jsonwebtoken, nodemailer, crypto, pdfkit, pdf-lib, morgan, fs, path. Aucune chaîne `gemini`, aucun paquet `@google/generative-ai`. `axios` et `twilio` sont dans `package.json` et ne sont requis par aucun fichier applicatif.

Il n’y a donc pas d’architecture d’appel, pas de clé API Gemini, pas de timeout, pas de quota, et pas d’appel inutile à mesurer. L’absence est vérifiée. Supposer qu’un client Flutter appelle Gemini de son côté serait une hypothèse : rien dans ce dépôt ne le montre.

## Contrat à préserver

Tant que le client mobile n’est pas dans ce dépôt, les chemins, les noms de champs (`mdp`, `prenom`, `nom`, `type`, `status`) et la forme `{ token, user }` du login sont le contrat public. Les corriger casse les appelants. Les durcir (ne plus renvoyer `mdp`) change aussi la réponse. À faire seulement avec un inventaire du client, hors de cette phase.
