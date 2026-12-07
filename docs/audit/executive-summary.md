# Synthèse

Audit en lecture seule du 6 décembre 2026, branche `chore/backend-modernization`, commit `4c271d9`. Runtime observé : Node v22.17.0, npm 11.8.0. Aucun fichier source n’a été modifié. `npm audit` a été exécuté sans `audit fix`. Aucune requête HTTP n’a été envoyée à l’API, et le contenu des PDF n’a pas été ouvert.

Les findings détaillés sont dans [technical-debt.md](technical-debt.md). Les autres rapports : [architecture](architecture-audit.md), [API](api-audit.md), [base](database-audit.md), [sécurité](security-audit.md), [dépendances](dependencies-audit.md).

## Ce que le dépôt est

Le brief décrit un chatbot de service client branché sur Gemini. Le code est une API Express pour des comptes `@esprit.tn` et des documents d’attestation (réclamation, demande de stage). Il n’y a pas de conversation, pas de message, et pas d’appel Gemini.

Point d’entrée : `index.js`, port 3000. Trois routeurs : `/user`, `/attestation`, `/admin`. Deux schémas Mongoose. La base est fixée à `mongodb://localhost:27017/owner`.

## Constats qui bloquent une modernisation sûre

1. Des identifiants de messagerie sont écrits dans `controller/user.controller.js` (lignes 15-21). Les valeurs ne sont pas recopiées ici. Elles sont dans Git.
2. Le secret JWT est une chaîne fixe, partagée par la signature (`controller/user.controller.js`, vers 347-352) et la vérification (`auth.js:14`). Le jeton expire au bout d’une heure, puis il est journalisé en clair (`user.controller.js:356`).
3. `GET /user` n’a pas d’authentification et renvoie tous les documents utilisateur, y compris le hash du mot de passe.
4. `GET /admin/filter-users` et `GET /admin/filter-attestations` passent `req.query` à `Model.find`. Mongoose 8.5.0, version installée, est dans la plage d’avis critiques de `npm audit` sur l’injection de recherche.
5. Il n’y a ni `.gitignore`, ni `.env`. `node_modules/` est versionné. `npm test` quitte avec le code 1. Il n’existe aucun test applicatif.

## Écart avec le brief

| Attendu par le brief | Observé dans le code |
|---|---|
| Chatbot, messages, Gemini | Absent. Aucun `require` lié à Gemini, Google AI, ou un client de chat |
| Couche services | Absente. Mail, PDF et Mongo vivent dans les contrôleurs |
| Variables d’environnement | Aucun `process.env` dans le code applicatif |
| Tests | Script `test` factice |

Ajouter Gemini ou réécrire l’API ne fait pas partie de cet audit. Le client Flutter, s’il existe, dépend des chemins actuels. Tout correctif doit les préserver ou être versionné.

## Ordre proposé, sans le faire ici

P0, avant le reste : sortir les secrets du code et les révoquer, fermer `GET /user`, refuser les opérateurs dans les filtres, empêcher l’assignation de masse du profil, limiter la lecture et l’écriture des attestations au propriétaire ou à un admin.

P1 : respecter `isBanned` et `isVerified` au login, recharger le rôle depuis Mongo, durcir l’OTP, monter Mongoose, Express, jsonwebtoken/jws et nodemailer dans une phase dépendances séparée, arrêter de versionner `node_modules`.

P2 : extraire mail et PDF des contrôleurs, middleware d’erreur, CORS et en-têtes seulement si un client navigateur est confirmé, tests d’API sur les parcours compte et attestation.

P3 : noms, codes HTTP 400 utilisés à la place de 404, champs morts.

La migration vers Node 26 (Active LTS) reste une phase à part. Node 22.17 est encore en Maintenance LTS jusqu’au 30 avril 2027. `package.json` n’a pas de champ `engines`.

Aucun correctif n’a été appliqué. La suite attend une approbation explicite.
