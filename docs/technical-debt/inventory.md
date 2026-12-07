# Inventaire

Les paragraphes de preuve restent dans [technical-debt.md](../audit/technical-debt.md). Ici : statut de la phase 3, priorité, et ce qu’il faudrait pour corriger. Lecture du 7 décembre 2026. Aucun correctif appliqué. HTTP non rejoué. PDF non ouverts.

Priorité P0 seulement quand le source montre un chemin exploitable sans hypothèse d’infra. L’effet en base ou chez le fournisseur mail reste `NOT VERIFIED` quand aucun client n’a été lancé.

## P0

### SEC-01 — Identifiants mail dans le source

- Statut : `CONFIRMED`. Catégorie : secrets.
- Preuve : `controller/user.controller.js:15-21`. Valeurs non recopiées. Déjà dans Git.
- Impact : prise du compte mail et des OTP.
- Exploitabilité : quiconque lit le dépôt ou l’historique. Rejeu contre Gmail : `NOT VERIFIED`.
- Remédiation : révoquer chez le fournisseur, puis sortir le secret du fichier.
- Complexité : S. Dépend de l’accès au compte mail. Test : le fichier ne contient plus de littéral d’auth, et un login mail avec l’ancien secret échoue chez le fournisseur.

### SEC-02 — Secret JWT statique

- Statut : `CONFIRMED`. Catégorie : JWT.
- Preuve : `user.controller.js:347-352`, `auth.js:14`. Même littéral. Pas de liste `algorithms` : voir SEC-14.
- Impact : fabrication de jetons `admin`.
- Exploitabilité : lecture du dépôt. Aucun jeton forgé pendant cette phase.
- Remédiation : secret hors du code, liste d’algorithmes à la vérification.
- Complexité : S. Dépend de SEC-01 pour le même geste de config. Test : un jeton signé avec l’ancien littéral est refusé.

### SEC-03 — Liste des utilisateurs publique

- Statut : `CONFIRMED`. Catégorie : autorisation.
- Preuve : `routers/user.router.js:8`, `getAll`.
- Impact : divulgation des comptes, y compris le hash.
- Exploitabilité : un GET sans jeton. Non rejoué.
- Remédiation : garde, et ne plus renvoyer `mdp`.
- Complexité : S. Dépend du client, qui n’est pas dans le dépôt. Test : sans jeton, la route répond 401.

### SEC-04 — Filtre Mongo contrôlé par la query string

- Statut : code `CONFIRMED`, effet en base `NOT VERIFIED`. Catégorie : NoSQL.
- Preuve : `admin.controller.js:76-86`.
- Impact : un admin, ou quiconque vole un jeton admin, choisit le filtre.
- Exploitabilité : le code passe `req.query` à `find`. Combinaison avec l’avis Mongoose non exécutée.
- Remédiation : liste blanche de champs scalaires.
- Complexité : S. Après SEC-02. Test : une query `$ne` est refusée.

### SEC-05 — Document utilisateur renvoyé en clair

- Statut : `CONFIRMED`. Catégorie : données.
- Preuve : `user.controller.js:357` renvoie `user` après le login.
- Impact : le hash quitte l’API.
- Exploitabilité : tout login réussi. Non rejoué.
- Remédiation : DTO sans `mdp`, `otp`, `jwtToken`.
- Complexité : S. Dépend du client. Test : la réponse de login n’a pas ces champs.

### SEC-06 — Assignation de masse sur le profil

- Statut : `CONFIRMED` pour l’appel, non rejoué en base. Catégorie : autorisation.
- Preuve : `user.controller.js:400-404`. `findByIdAndUpdate` saute le hook de hash.
- Impact : `role: admin` ou un `mdp` en clair.
- Exploitabilité : un jeton quelconque et un corps JSON. Non rejoué.
- Remédiation : liste de champs. Hasher si `mdp` est accepté.
- Complexité : S. Test : un `role` dans le corps ne change pas le document.

### SEC-07 — Attestations sans contrôle de propriétaire

- Statut : `CONFIRMED` par absence du test, non rejoué. Catégorie : IDOR.
- Preuve : `attestation.route.js:12`, `:15`, `:18`, `:21`. Seul `GET /my-pdfs` (`:6`) filtre par compte.
- Impact : lire, modifier, supprimer le document d’un autre compte connecté.
- Exploitabilité : changer l’id dans l’URL. Non rejoué.
- Remédiation : `studentId` égal à `req.user.id`, sauf admin explicite. `updateAttestation` passe aujourd’hui `req.body` à `findByIdAndUpdate` (`attestation.controller.js:64-67`) : un contrôle de propriétaire ne suffit pas, `status`, `studentId` et `pdfPath` ne doivent pas venir du corps.
- Complexité : S. Test : le document de B répond 403 au jeton de A.

## P1

### SEC-08 — Bannissement et vérification ignorés au login

- Statut : `CONFIRMED`. `login` ne lit pas `isBanned` ni `isVerified`.
- Impact : un compte banni ou non vérifié ouvre une session.
- Exploitabilité : le code du login. Non rejoué.
- Remédiation : refuser ces deux états. Décision humaine pour un admin créé par `addAdmin` si `isVerified` est faux.
- Complexité : S. Test : un compte `isBanned` reçoit un refus.

### SEC-09 — Le rôle n’est pas rechargé

- Statut : `CONFIRMED`. `adminauth.js` n’appelle pas `findById`.
- Impact : un admin rétrogradé garde le rôle du jeton jusqu’à une heure.
- Remédiation : relire le compte, ou comparer au `jwtToken` stocké.
- Complexité : S. Dépend de SEC-02. Test : après changement de rôle en base, l’ancien jeton est refusé.

### SEC-10 — OTP devinable et non lié au compte

- Statut : `CONFIRMED`. `user.controller.js:437` et `:471-474`. `generateOTP` (lignes 11-13) n’est pas appelée.
- Impact : réinitialisation du mot de passe sans prouver l’email à l’étape reset. L’étape oubli répond 400 si l’email est inconnu.
- Remédiation : OTP lié à l’email, générateur cryptographique, réponse identique si l’email manque.
- Complexité : M. Dépend de SEC-01. Test : un OTP d’un autre compte est refusé.

### SEC-11 — PDF publics

- Statut : `CONFIRMED` pour le serveur de fichiers. Contenu des PDF : non ouvert.
- Preuve : `index.js:14` et `:18`. La demande de stage écrit sous `public/` et pose `Validé` (`attestation.controller.js:336`).
- Impact : quiconque devine l’URL lit le fichier.
- Remédiation : ne plus servir `public/` sans garde, ou sortir les PDF de cette racine.
- Complexité : M. Test : un GET du fichier sans jeton est refusé.

### SEC-12 — `node_modules` versionné

- Statut : `CONFIRMED`. Pas de `.gitignore`.
- Impact : clone dépendant de l’OS pour bcrypt. Le binaire suivi n’est pas celui de cette machine.
- Remédiation : ignorer `node_modules`, documenter `npm ci`. Hors de cette phase.
- Complexité : M. Casse un clone tant que l’install n’est pas documentée.

### API-01 — Attestation de réussite

- Statut : `CONFIRMED` en lecture. Non exécuté.
- Preuve : `year` string (`attestation.model.js:19`), `getFullYear` à `attestation.controller.js:140`, `port` à la ligne 149. Le `catch` 152-156 enverrait 400 si la ligne 140 lève.
- Remédiation : imprimer `year` tel quel, URL sans variable absente.
- Complexité : S. Test : une fixture string produit un PDF. Pas les PDF déjà dans `public/`.

### DEP-01 — Avis npm

- Statut : `CONFIRMED` pour le rapport du 7 décembre 2026 (23 avis, mêmes comptes que la phase 1). Atteignabilité : seulement mongoose, express, nodemailer, morgan, jws.
- Remédiation : monter les versions après des tests. Pas dans cette phase.
- Complexité : M. Dépend de TEST-01. `find` peut changer avec Mongoose.

## P2

### SEC-13 — Pas de limite de débit

- Statut : `CONFIRMED` absent sur login, inscription, OTP. Pas un P0 : l’impact est le bourrage, pas une porte déjà ouverte.
- Remédiation : limiteur sur ces trois routes.
- Complexité : S. Test : au-delà du seuil, la route répond 429.

### SEC-14 — `jwt.verify` sans liste d’algorithmes

- Statut : omission `CONFIRMED` (`auth.js:14`). Attaque par algorithme : `NOT VERIFIED`.
- Impact : la vérification accepte ce que la librairie accepte par défaut.
- Remédiation : passer `algorithms` explicitement, avec SEC-02.
- Complexité : S. Test : un jeton d’un autre algorithme est refusé.

### ARCH-01 — Pas de couche service

- Statut : `CONFIRMED`. Pas de dossier `services/`. Dette de structure, pas une faille.
- Remédiation : seulement après les gardes. Complexité : L.

### ARCH-02 — Imports morts et paquets inutiles

- Statut : `CONFIRMED`. `axios`, `twilio`, `multer` non requis. `index.js` importe des modèles non utilisés.
- Remédiation : retirer les `require` morts. Complexité : S. Après SEC-12 si le lockfile change.

### ARCH-03 — Erreurs en 400

- Statut : `CONFIRMED`. Pas de middleware à quatre arguments. Les `catch` répondent surtout 400 et renvoient parfois `error`.
- Remédiation : statuts distincts, message sans objet d’erreur brut.
- Complexité : M.

### API-02 — Activités et compteurs

- Statut : `CONFIRMED` en lecture. La projection d’activités ne correspond pas au schéma. Détail dans l’audit.
- Complexité : S.

### API-03 — Lien vers `/login`

- Statut : `CONFIRMED`. `user.controller.js:218`. La route n’existe pas.
- Complexité : S.

### TEST-01 — Aucun test

- Statut : `CONFIRMED`. `npm test` quitte 1 par un echo.
- Remédiation : tests d’API sur une base jetable, jamais `owner`.
- Complexité : L. Bloque DEP-01.

## P3

### SEC-15 — CORS et Helmet absents

- Statut : `CONFIRMED` absents de `index.js:14-23`. Pas un contournement d’authentification.
- Impact : un navigateur sur une autre origine, et des en-têtes de durcissement manquants. Le client n’est pas dans le dépôt.
- Priorité : P3. Remédiation : seulement si un client web est décidé.
- Complexité : S.

### QUAL-01 — Noms doubles

- Statut : `CONFIRMED`. `model("user")` ligne 109 puis `model("User")` ligne 111. `mdp` est le nom public du mot de passe.
- Remédiation : un seul `mongoose.model`. Ne pas renommer `mdp` sans le client.
- Complexité : M.

### GAP-01 — Gemini

- Statut : `NOT IMPLEMENTED`. Aucune occurrence hors `node_modules`. Pas une vulnérabilité.
- Le README décrit les comptes et les attestations. Il ne promet pas Gemini.
- Remédiation : aucune, sauf décision produit dans [target.md](../architecture/target.md).
