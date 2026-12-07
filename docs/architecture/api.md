# API

Les contrats par méthode sont dans [api-audit.md](../audit/api-audit.md). Cette page ne les répète pas.

Préfixes montés dans `index.js:25-27` :

- `/user` — `routers/user.router.js`. `POST /` et `GET /` n’ont pas de garde (`user.router.js:7-8`).
- `/attestation` — `routers/attestation.route.js`. Chaque route passe par `auth`.
- `/admin` — `routers/admin.router.js:6-14`. Chaque route passe par `auth` puis `adminauth`.

`POST /user/admin` (`user.router.js:11`) et `PUT /user/ban/:userId` (`user.router.js:14`) montent `auth` seulement. Le rôle est relu dans le contrôleur.

Statut : lu dans les routeurs le 2026-12-07, commit de source `4c271d9`. Aucune requête HTTP rejouée.
