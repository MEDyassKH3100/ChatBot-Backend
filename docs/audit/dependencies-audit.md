# Dépendances

`npm audit` le 6 décembre 2026, sans `npm audit fix` et sans installation. Code de sortie 1. Métadonnées de l’outil : 281 dépendances de production, 0 de développement, 1 optionnelle. Vulnérabilités : 4 critiques, 10 hautes, 5 modérées, 4 basses, total 23.

Versions résolues dans `package-lock.json` (lockfileVersion 3). `package.json` ne fixe pas `engines`.

## Paquets directs

Un paquet est « utilisé » s’il apparaît dans un `require` hors `node_modules`.

| Paquet | Version | Utilisé par l’application | Avis `npm audit` sur cette version |
|---|---|---|---|
| express | 4.20.0 | `index.js`, routeurs | haute, via body-parser, cookie, path-to-regexp, qs, serve-static. Plage citée jusqu’à 4.22.2 |
| mongoose | 8.5.0 | modèles, `config/db.js` | critique, injection de recherche et `$nor`. Plage citée jusqu’à 8.24.9 |
| bcrypt | 5.1.1 | modèle User, login | aucun avis direct dans ce rapport |
| jsonwebtoken | 9.0.2 | `auth.js`, login | pas d’avis direct. Transitif `jws` inférieur à 3.2.3 en sévérité haute |
| nodemailer | 6.9.15 | contrôleur utilisateur | haute. Plage citée jusqu’à 10.1.3 (injection SMTP, domaine destinataire) |
| morgan | 1.10.0 | `index.js` | modérée, log forging. Plage jusqu’à 1.12.0 |
| pdf-lib | 1.17.1 | demande de stage | aucun avis direct |
| pdfkit | 0.15.0 | attestation de réussite | aucun avis direct |
| nodemon | 3.1.4 | script `dev` seulement | aucun avis direct. Classé en `dependencies`, pas en `devDependencies` |
| axios | 1.7.7 | non | haute (SSRF, DoS). Inutile au runtime actuel |
| body-parser | 1.20.3 | non. `express.json()` est utilisé | haute (DoS). Express l’embarque déjà |
| twilio | 5.3.2 | non | aucun avis direct dans ce rapport |
| multer | 1.4.5-lts.1 | non | aucun avis direct. Aucun upload dans les routeurs |
| follow-redirects | 1.15.9 | non | modérée, fuite d’en-têtes d’auth |
| crypto | 1.0.1 | non | paquet npm obsolète. `require("crypto")` résout le module natif Node : `require.resolve` a renvoyé `crypto`, et `randomBytes` est celui du natif |
| https | 1.0.0 | non | paquet npm distinct du module natif. Aucun `require` applicatif |

Les avis transitifs critiques hors de cette table : `form-data` (aléa de boundary, injection CRLF), `proxy-addr` (usurpation d’IP), `tar` (écriture de fichier via lien). Ils entrent par l’arbre, notamment `@mapbox/node-pre-gyp` pour bcrypt. Les retirer à la main dans `node_modules` ne tient pas : le dossier est versionné.

Autres avis hauts transitifs lus dans le rapport : `brace-expansion`, `minimatch`, `path-to-regexp`, `picomatch`, `@mapbox/node-pre-gyp`. Modérés : `glob`, `qs`, `rimraf`. Bas : `cookie`, `on-headers`, `send`, `serve-static`.

## Ce que l’audit ne dit pas

`npm audit` ne prouve pas qu’une CVE est atteignable. Axios n’est pas appelé. Body-parser n’est pas monté par l’application, mais Express 4.20 l’utilise pour `express.json()`. Mongoose est appelé, et `find(req.query)` est un chemin concret vers l’avis d’injection. Nodemailer est appelé avec un transporteur mail. C’est le croisement utile, pas la liste brute.

Aucun correctif de version n’a été appliqué. `npm audit fix` peut changer le comportement. Il appartient à une phase dépendances, après les tests qui manquent aujourd’hui.

## `node_modules` dans Git

Le dépôt suit `node_modules`, y compris le binaire `bcrypt`. Le fichier suivi est une DLL Windows. Sur cette machine (darwin arm64) il a fallu réinstaller le binaire Mach-O pour que `require("bcrypt")` charge. Ce binaire local n’est pas dans le commit `4c271d9`. Un clone propre sur Mac retombe sur la DLL et `dlopen` échoue. Vérifié le 5 décembre 2026, avant cet audit.

Conséquence : la branche ne construit pas de la même façon selon l’OS, et un commit du binaire Mac casserait Windows. La sortie propre est un `.gitignore` sur `node_modules/` et un install par machine. Cela change le contenu du dépôt. Hors de cette phase.

## Scripts

`package.json` :

- `npm test` exécute un `echo` d’erreur et quitte 1. Exécuté pendant la phase 0.
- `npm run dev` lance `nodemon index.js`.
- Pas de `start`, pas de lint.

`nodemon` en dépendance de production est installé même si l’on ne lance pas le mode dev. Comme il n’y a pas de `devDependencies`, `npm install --omit=dev` ne retire rien.
