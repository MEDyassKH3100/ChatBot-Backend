# Validation et MongoDB

Preuves : [database-audit.md](../audit/database-audit.md) et [security-audit.md](../audit/security-audit.md). Aucun insert rejoué. Aucune base de test : `config/db.js:4` vise `owner` sur localhost, sans `process.env`.

## Entrées

Les schémas User et Attestation valident à l’écriture (email, CIN, `mdp`, enum `status`). Ils ne filtrent pas une lecture.

`updateProfile` passe `req.body` entier à `findByIdAndUpdate` (`user.controller.js:393-404`). [SEC-06](../audit/technical-debt.md).

`updateAttestation` fait de même avec l’id de l’URL (`attestation.controller.js:64-67`). Un contrôle de propriétaire laisserait encore écrire `status`, `studentId` ou `pdfPath`. [SEC-07](../audit/technical-debt.md).

`filterUsers` et `filterAttestations` font `Model.find(req.query)` (`admin.controller.js:76-86`). Une query string peut porter un opérateur. Le code est `CONFIRMED`. L’effet sur une base réelle n’a pas été exécuté : `NOT VERIFIED`. Finding [SEC-04](../audit/technical-debt.md). Mongoose 8.5.0 est dans la plage critique citée par `npm audit` jusqu’à 8.24.9. [DEP-01](../audit/technical-debt.md).

## Ce que le dépôt ne montre pas

TLS, utilisateur Mongo à droits réduits, exposition réseau au-delà de `localhost`, sauvegardes : aucune config dans ce dépôt. Statut : `NOT VERIFIED`. Ce n’est pas un constat d’absence sur la machine qui héberge Mongo.

L’échec de connexion est journalisé et n’empêche pas `index.js:28` d’écouter.
