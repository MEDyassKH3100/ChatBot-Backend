# Modèle de menace

Lecture du source au commit `2c739af`, qui contient le code applicatif de `4c271d9`. Aucune requête HTTP rejouée. Aucun PDF ouvert. Les preuves détaillées restent dans [security-audit.md](../audit/security-audit.md).

## Actifs

- Compte : `model/user.model.js`. Email, hash `mdp`, rôle, `jwtToken`, OTP.
- Document : `model/attestation.model.js`. Réclamation et demande de stage sont des valeurs de `type`, pas des modèles.
- Jeton : JWT `{ id, role }`, une heure. Pas une collection.
- Base : `mongodb://localhost:27017/owner`, lue dans `config/db.js:4`.
- Lettres PDF sous `public/`, servies sans auth (`index.js:14` et `index.js:18`).

## Acteurs

- Anonyme : `POST /user`, `GET /user`, `POST /user/login`, mot de passe oublié, vérification d’email. `routers/user.router.js`.
- `user` : jeton dont `role` vaut `user`.
- `admin` : jeton dont `role` vaut `admin`. `adminauth.js:3` lit ce champ, il ne relit pas Mongo.

## Frontières

`auth.js` est la seule frontière d’identité. `adminauth.js` est la frontière de rôle pour `/admin` seulement. `POST /user/admin` et `PUT /user/ban/:userId` montent `auth` sans `adminauth` (`user.router.js:11` et `:14`). `addAdmin` et `banUser` refusent ensuite un rôle autre que `admin`, lu dans le jeton (`user.controller.js:238` et `:288`), pas rechargé depuis Mongo.

## Scénario — document d’un autre compte

Utilisateur A envoie `GET`, `PUT` ou `DELETE /attestation/:id` avec l’identifiant d’un document de B.

Le routeur exige un jeton pour la liste, la lecture, la mise à jour, la suppression et `generatePDF` (`attestation.route.js:12`, `:15`, `:18`, `:21`, `:24`). Ces chemins ne comparent pas `studentId` à `req.user.id`. `createAttestation` pose `studentId` depuis le jeton (`attestation.controller.js:13-16`). `GET /my-pdfs` (`attestation.route.js:6`) filtre par compte.

Statut : `CONFIRMED` par lecture. Non rejoué. Finding [SEC-07](../audit/technical-debt.md).

## Ce qui n’est pas une menace de ce dépôt

Conversation, message et Gemini ne sont pas câblés. [absent.md](../architecture/absent.md). `GAP-01` : `NOT IMPLEMENTED`.
