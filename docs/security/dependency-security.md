# Dépendances

`npm audit --json` le 7 décembre 2026, sans `npm audit fix` et sans installation. Code de sortie 1. Même décompte que [dependencies-audit.md](../audit/dependencies-audit.md) et [DEP-01](../audit/technical-debt.md) : 281 dépendances de production, 0 de développement, 4 critiques, 10 hautes, 5 modérées, 4 basses, total 23.

Un avis n’est pas une preuve d’atteinte. Croisement avec les `require` applicatifs :

- mongoose 8.5.0, critique, appelé, et `find(req.query)` est un chemin concret. [SEC-04](../audit/technical-debt.md).
- express 4.20.0, haute, appelé (`index.js`).
- nodemailer, jusqu’à 10.1.3 dans l’avis, haute, appelé (`user.controller.js`).
- morgan 1.10.0, modérée, appelé (`index.js:23`).
- jsonwebtoken 9.0.2, pas d’avis direct ; `jws` transitif inférieur à 3.2.3, haute. La vérification est `auth.js:14`.
- axios 1.7.7, haute, aucun `require` applicatif. `twilio` 5.3.2 non plus.

`package.json` ne sépare pas `devDependencies`. `nodemon` est donc installé en production. Pas de `engines`.

Aucun changement de version dans cette phase.
