# Architecture

## Arborescence réelle

Le serveur tient en 12 fichiers applicatifs, environ 1 300 lignes hors `package.json`.

| Chemin | Rôle observé |
|---|---|
| `index.js` | Crée Express, sert `public/`, monte les trois routeurs, écoute le port 3000 |
| `config/db.js` | `mongoose.connect` vers `mongodb://localhost:27017/owner` dès l’import |
| `auth.js` | Lit `Authorization: Bearer`, vérifie le JWT, pose `req.user` |
| `adminauth.js` | Refuse si `req.user.role !== "admin"` |
| `routers/user.router.js` | Comptes |
| `routers/attestation.route.js` | Documents et PDF |
| `routers/admin.router.js` | Compteurs et filtres |
| `controller/user.controller.js` | Inscription, mail, login, profil, OTP, ban |
| `controller/attestation.controller.js` | CRUD, PDFKit, pdf-lib |
| `controller/admin.controller.js` | `countDocuments` et `find` |
| `model/user.model.js` | Schéma compte, hash bcrypt dans `pre("save")` |
| `model/attestation.model.js` | Schéma document, `pre("save")` qui relit l’utilisateur |

Il n’y a pas de dossier `services/`, `middleware/`, `src/`, ni `server.js`. Le README du commit `9b61800` décrivait cette arborescence. Elle n’est pas dans ce commit.

## Flux

```mermaid
flowchart LR
  client[Client HTTP] --> indexJs[index.js]
  indexJs --> userRouter["/user"]
  indexJs --> attestationRouter["/attestation"]
  indexJs --> adminRouter["/admin"]
  userRouter --> authMw[auth.js]
  attestationRouter --> authMw
  adminRouter --> authMw --> adminAuth[adminauth.js]
  authMw --> controllers[Controllers]
  adminAuth --> controllers
  controllers --> models[Models]
  models --> mongo[(MongoDB owner)]
  controllers --> gmail[Nodemailer Gmail]
  controllers --> disk[public/ et templates/]
```

`GET /user`, `POST /user`, `POST /user/login`, `POST /user/forgotpassword`, `POST /user/resetpassword` et `GET /user/verifyemail/:token` n’envoient pas la requête à `auth.js`.

## Séparation des responsabilités

Le découpage dossiers ressemble à du MVC. Les responsabilités ne le sont pas.

Les contrôleurs ouvrent la base, envoient le mail, écrivent des PDF, construisent le HTML, signent le JWT et choisissent les codes HTTP. Il n’y a pas de service réutilisable. Le transporteur nodemailer est créé au chargement du module utilisateur, avec ses identifiants dans le fichier.

`index.js` importe `UserModel`, `AttestationModel`, `auth` et `adminAuth` sans les utiliser (lignes 3, 7, 9, 11). La connexion Mongo part de `config/db.js` parce que les modèles importent ce fichier.

`model/attestation.model.js` importe `config/db` et ne l’utilise pas. `controller/admin.controller.js` importe `mongoose` et ne l’utilise pas. `controller/attestation.controller.js` importe `mongoose` pour `Types.ObjectId` seulement.

## Authentification et erreurs

Deux middlewares seulement : `auth.js` et `adminauth.js`. Pas de middleware d’erreur Express, pas de `cors`, pas de `helmet`, pas de limiteur de débit. Morgan est en mode `dev` (`index.js:23`).

Presque toutes les erreurs métier répondent `400`, y compris « non trouvé » et « token absent ». Le corps inclut souvent l’objet `error`, donc un message Mongoose peut sortir vers le client. Vérifié par lecture des `catch` dans les trois contrôleurs. Aucun de ces chemins n’a été rejoué par un appel HTTP.

## Intégrations externes

| Intégration | Présente |
|---|---|
| MongoDB via Mongoose | Oui, `config/db.js` |
| Gmail via nodemailer | Oui, module utilisateur |
| PDFKit et pdf-lib | Oui, contrôleur attestation |
| Gemini ou autre LLM | Non |
| Twilio | Dépendance déclarée, aucun `require` applicatif |
| Axios | Dépendance déclarée, aucun `require` applicatif |

## Inventaire des composants

| Composant | Fichier | Dépend de |
|---|---|---|
| Bootstrap HTTP | `index.js` | express, morgan, trois routeurs |
| Connexion | `config/db.js` | mongoose |
| Garde JWT | `auth.js` | jsonwebtoken |
| Garde rôle | `adminauth.js` | `req.user` déjà posé |
| Compte | `model/user.model.js` | mongoose, bcrypt, `config/db` |
| Document | `model/attestation.model.js` | mongoose, modèle User |
| Parcours compte | `controller/user.controller.js` | modèle User, bcrypt, jsonwebtoken, nodemailer, `crypto` (module natif Node) |
| Parcours document | `controller/attestation.controller.js` | modèles, pdfkit, pdf-lib, fs, path |
| Parcours admin | `controller/admin.controller.js` | modèles |

## Dette de structure

`controller/user.controller.js` fait 495 lignes et mélange inscription, vérification, admin, ban, session et OTP. `controller/attestation.controller.js` fait 369 lignes et contient deux générateurs PDF indépendants. Un changement de mail touche le même module que le login.

Cette dette est réelle. La séparer est un refactor, pas un correctif de cet audit.
