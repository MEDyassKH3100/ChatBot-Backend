# Backlog priorisé

Ordre de lecture, pas un commit. Chaque ligne pointe vers [inventory.md](inventory.md). Rien n’est implémenté.

## 1. Sécurité critique

- SEC-01 — révoquer le secret mail, puis le retirer du fichier.
- SEC-02 — secret JWT hors du source.
- SEC-03 — `GET /user` exige un jeton, et ne renvoie pas le hash.
- SEC-05 — la réponse de login est un DTO.
- SEC-06 — le profil n’accepte qu’une liste de champs, et hashe `mdp` s’il est permis.
- SEC-07 — une attestation n’est lisible que par son `studentId`, ou par un admin rechargé. `updateAttestation` ne prend pas `status`, `studentId` ni `pdfPath` dans `req.body` (`attestation.controller.js:64-67`).
- SEC-04 — `find` n’accepte qu’une liste blanche de scalaires.

## 2. Sécurité haute

- SEC-08 — login refuse `isBanned`. La règle `isVerified` est une décision humaine.
- SEC-09 — le rôle est relu, ou le jeton est comparé à `jwtToken`.
- SEC-10 — OTP lié au compte, générateur cryptographique.
- SEC-11 — les PDF ne sont plus servis sans garde.
- API-01 — `year` imprimé tel quel, URL sans `port` absent.
- DEP-01 — P1. Monter mongoose, express, nodemailer, jws et morgan seulement après TEST-01. Le rang reste haute ; l’exécution attend les tests.

## 3. Sécurité moyenne

- SEC-13 — limiteur sur login, inscription, OTP.
- SEC-14 — P2. `algorithms` explicite. Le changement part avec SEC-02, le rang reste moyenne.

## 4. Dette et maintenabilité

- TEST-01 — tests sur une base jetable.
- ARCH-03 — ne plus renvoyer l’objet `error`, distinguer 401 et 400.
- API-02, API-03 — compteurs et lien `/login`.
- SEC-12 — `node_modules` sort de Git, avec `npm ci` documenté.
- ARCH-02 — retirer les `require` et paquets non appelés (`axios`, `twilio`, `multer`).
- ARCH-01 — découpage mail et PDF seulement après les gardes.

## 5. Bas

- SEC-15 — CORS et Helmet si un client web existe.
- QUAL-01 — un seul nom de modèle. Ne pas renommer `mdp` sans le client.
- GAP-01 — aucune tâche. Gemini est `NOT IMPLEMENTED`.
