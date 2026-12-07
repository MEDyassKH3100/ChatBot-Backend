# Données

Schémas, index et requêtes : [database-audit.md](../audit/database-audit.md). Cette page ne reprend pas le tableau des champs.

Deux modèles. `model/user.model.js:109` enregistre `"user"`. `model/user.model.js:111` exporte `"User"`. `model/attestation.model.js:12` relie `studentId` à `"User"`.

`year` est une string (`attestation.model.js:19`). `status` est un enum (`attestation.model.js:21-25`). Le hook `attestation.model.js:33` réécrit `fullName` depuis le compte.

Connexion : `config/db.js`, base `owner` sur `localhost:27017`. L’échec de connexion n’empêche pas `index.js:28` d’écouter.

Statut : lu dans les modèles. Aucun document inséré pendant cette rédaction.
