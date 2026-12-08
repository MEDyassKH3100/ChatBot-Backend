# Rapport des tests unitaires

Phase 4.2, le 7 décembre 2026. `npm run test:unit` : 31 tests, sortie 0. Aucune logique métier modifiée. Aucun mock de bcrypt, de Mongoose, ni de jsonwebtoken. La réponse Express des middlewares est un objet local, parce que ces fonctions s’appellent sans serveur HTTP. Les tests d’intégration ne sont pas ajoutés. Le smoke de la phase 4.1 reste en place.

`.mocharc.js` a `recursive: true`, sinon Mocha ne voit pas `tests/unit/models/` ni `tests/unit/middleware/`.

## Composants absents

Il n’existe pas de modèle Document. Le document stocké est `Attestation` (`model/attestation.model.js`). `mongoose.models.Document` est absent.

Le contrôle du jeton et l’authentification sont le même fichier, `auth.js`. Le contrôle de permission est `adminauth.js`. Il n’y a pas de module d’utilitaires de validation : les règles sont les validateurs des schémas. `generateOTP` dans `controller/user.controller.js` n’est pas exportée et n’est pas appelée. Elle n’a pas de test unitaire, pour ne pas modifier le contrôleur.

Le premier test du hash attendait le mot de passe en clair. Il a échoué : la valeur stockée était un hash bcrypt. L’assertion a ensuite été corrigée. Le modèle n’a pas été modifié.

## User — `model/user.model.js`

| Comportement | Résultat attendu | Test |
|---|---|---|
| Création avec un mot de passe fort | la valeur stockée n’est pas le texte saisi, et `bcrypt.compare` répond vrai | `stores a bcrypt hash instead of the submitted password` |
| `nom` absent | message `Le nom est requis.` | `rejects a user without a nom` |
| `nom` avec un chiffre | message qui contient `alphabétique` | `rejects a nom that is not alphabetic` |
| email hors `prenom.nom@esprit.tn` | message qui contient `esprit.tn` | `rejects an email that is not prenom.nom@esprit.tn` |
| email avec des majuscules | stocké en minuscules, validation acceptée | `lowercases the email before validation` |
| mot de passe faible | message qui contient `mot de passe doit être fort` | `rejects a password that misses the strength rule` |
| rôle `user` sans `cin` ni `identifiant` | les deux champs sont `required` | `requires cin and identifiant when the role is user` |
| `cin` qui n’a pas huit chiffres | message qui contient `CIN valide` | `rejects a cin that is not eight digits` |
| rôle `admin` sans `cin` ni `identifiant` | la validation passe | `allows an admin without cin and identifiant` |
| rôle hors `user` et `admin` | erreur `enum` | `rejects a role outside user and admin` |
| second `save` sans changer `mdp` | le hash reste le même | `does not rewrite the hash when mdp is not modified` |
| `mdp` remplacé par un autre mot de passe fort | nouveau hash, l’ancien texte ne correspond plus | `hashes a replacement password` |

## Attestation — `model/attestation.model.js`

| Comportement | Résultat attendu | Test |
|---|---|---|
| Nom du modèle | `Attestation`, pas `Document` | `is the only stored document model` |
| Document vide | `studentId`, `type`, `fullName`, `course` et `year` sont requis | `requires studentId, type, fullName, course and year` |
| `year` | le chemin du schéma est `String`, et `"2026"` reste une chaîne | `keeps year as a string` |
| `status` `Brouillon` | erreur `enum` | `accepts only Validé, En attente and Refusé` |
| `status` omis | défaut `En attente` | `defaults status to En attente` |
| `save` avec un compte existant | `fullName` devient `prenom nom` du compte, même si une autre valeur était fournie | `rewrites fullName from the linked account on save` |
| `save` avec un `studentId` inconnu | `fullName` fourni est conservé | `keeps the given fullName when the account does not exist` |
| type `Attestation de Stage` | la valeur est stockée telle quelle | `stores a stage request as an attestation type` |

Réclamation est l’autre type, déjà produit par `buildAttestation`. Ce n’est pas un second modèle.

## Jeton et authentification — `auth.js`

| Comportement | Résultat attendu | Test |
|---|---|---|
| en-tête absent | 400, `Accès refusé. Aucun token fourni.` | `answers 400 when the bearer token is missing` |
| jeton illisible | 400, `Token invalide.` | `answers 400 when the token cannot be verified` |
| jeton expiré | 400, `Token invalide.` | `answers 400 when the token is expired` |
| jeton signé avec `JWT_SECRET` de test | `next` est appelé, `req.user.id` et `req.user.role` sont posés | `sets req.user from a token signed with the test secret` |

## Permission — `adminauth.js`

| Comportement | Résultat attendu | Test |
|---|---|---|
| `req.user.role` vaut `user` | 400, message qui contient `administrateur` | `answers 400 when the role is not admin` |
| `req.user.role` vaut `admin` | `next` est appelé | `calls next when the role is admin` |
| `req.user` absent | `TypeError` | `throws when req.user is missing` |

Le dernier cas est le comportement actuel : le middleware lit `req.user.role` sans garde. Il n’a pas été modifié.

## Hors de ce rapport

Les quatre tests d’origine de `tests/unit/harness.test.js` vérifient l’environnement de la phase 4.1. La phase 4.5 ajoute `loads the JSON mail transport`. `npm run test:unit` est alors à 32 tests, sortie 0. Les oracles SEC du backlog sont dans [security-regression-report.md](security-regression-report.md).
