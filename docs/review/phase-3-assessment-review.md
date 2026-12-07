# Revue de l’évaluation — phase 3

Revue du 7 décembre 2026, après les pages `docs/security/` et `docs/technical-debt/`. Lecture du source. Aucun appel HTTP. Aucun PDF ouvert. Aucun fichier JavaScript modifié : `git diff --name-only` sur les `*.js` hors `node_modules` ne liste rien.

## Ce qui a été vérifié

`python3 -I _tools/links.py` : 61 fichiers, 240 liens, 0 cassé, code de sortie 0. Les emplacements `controller/user.controller.js:15-21`, `347-352`, `auth.js:14`, `user.router.js:8`, `user.controller.js:400-404` et `attestation.controller.js:64-67` correspondent au source. Les valeurs des secrets ne sont pas dans ces pages.

Gemini est `NOT IMPLEMENTED`. Le README décrit les comptes et les attestations. `current.md` et `target.md` restent deux fichiers.

Les identifiants restent `SEC-01` et la suite. `SEC-14` et `SEC-15` sont les seuls ajouts. Helmet et CORS sont P3.

## Écarts de la revue indépendante, corrigés ensuite

- Le backlog mettait `SEC-14` (P2) en sécurité haute et `DEP-01` (P1) en sécurité moyenne. Les sections suivent maintenant le rang de l’inventaire. `SEC-14` part quand même dans le même changement que `SEC-02`, sans changer de rang. `DEP-01` reste haute et attend `TEST-01`.
- La remédiation de `SEC-07` ne parlait que du propriétaire. `updateAttestation` passe `req.body` à `findByIdAndUpdate` (`attestation.controller.js:64-67`). Le backlog, l’inventaire et la feuille de route interdisent aussi `status`, `studentId` et `pdfPath` venus du corps.
- La liste, la lecture, la mise à jour, la suppression et `generatePDF` sont les chemins sans contrôle de propriétaire. La création pose `studentId` depuis le jeton.
- `addAdmin` et `banUser` relisent le rôle dans le jeton (`user.controller.js:238` et `:288`), pas dans Mongo.
- `SEC-15` cite `index.js:14-23`. Le journal de `updateProfile` est à `user.controller.js:411`.

## Verdict

L’évaluation peut servir de contrat pour une phase de correctifs. Elle n’applique aucun correctif. Les cases humaines de `docs/architecture/target.md` restent ouvertes.
