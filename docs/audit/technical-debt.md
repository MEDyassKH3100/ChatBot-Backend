# Dette technique

Chaque finding est lu dans le code au commit `4c271d9`, sauf mention « hypothèse ». Aucun correctif n’est appliqué. Les tests de vérification sont ceux à écrire plus tard. Ils n’existent pas aujourd’hui.

Complexité : S (un fichier, peu de branches), M (plusieurs fichiers, contrat API à préserver), L (dépôt, historique Git, ou montée de dépendances).

## P0

### SEC-01 — Identifiants mail dans le source

- Catégorie : sécurité.
- Description : le transporteur nodemailer est créé avec une adresse et un mot de passe en clair.
- Preuve : `controller/user.controller.js:15-21`. Vérifié. Valeurs non recopiées.
- Impact : quiconque clone le dépôt peut envoyer du mail avec ce compte. L’historique Git conserve la valeur même après un retrait du fichier.
- Correctif : révoquer le mot de passe chez le fournisseur, lire les identifiants depuis l’environnement, ajouter `.gitignore`.
- Dépend de : SEC-12 (`.gitignore`).
- Complexité : S pour le code, plus la révocation manuelle.
- Test : le module démarre avec des variables d’environnement de test. Un grep du dépôt ne retrouve plus le motif d’un mot de passe d’application.

### SEC-02 — Secret JWT statique

- Catégorie : sécurité.
- Description : la même chaîne signe et vérifie tous les jetons. Elle est dans Git.
- Preuve : `controller/user.controller.js:347-352`, `auth.js:14`. Expiration `1h` vérifiée. Chaîne non recopiée.
- Impact : n’importe qui peut forger un JWT `admin` jusqu’au changement de secret.
- Correctif : secret par environnement, liste `algorithms: ["HS256"]` à la vérification, rotation.
- Dépend de : SEC-12. Casser les jetons déjà émis est voulu.
- Complexité : S.
- Test : un jeton signé avec l’ancienne chaîne est rejeté. Un jeton de test signé avec le secret de test est accepté.

### SEC-03 — Liste des utilisateurs publique

- Catégorie : sécurité.
- Description : `GET /user` n’a pas de garde et renvoie tous les documents, hash inclus.
- Preuve : `routers/user.router.js:6-8`, `controller/user.controller.js:326-329`. Vérifié.
- Impact : fuite de l’annuaire et des hash.
- Correctif : réserver la route à un admin, projeter sans `mdp`, `otp`, `jwtToken`, `verificationToken`.
- Dépend de : le client Flutter s’il appelle `GET /user` sans jeton. À confirmer hors dépôt. Hypothèse sur le client, fait vérifié sur l’API.
- Complexité : S, M si le client en dépend.
- Test : sans header, réponse 401. Avec un JWT `user`, réponse 403. Avec un JWT `admin`, liste sans `mdp`.

### SEC-04 — Filtre Mongo contrôlé par la query string

- Catégorie : sécurité, base.
- Description : les filtres admin passent `req.query` à `find`.
- Preuve : `controller/admin.controller.js:74-86`. Mongoose 8.5.0 est dans la plage critique d’injection de recherche (`npm audit`). Les deux faits sont vérifiés. L’exploitation n’a pas été jouée.
- Impact : lecture au-delà du filtre métier, y compris des champs secrets, pour tout détenteur d’un JWT admin.
- Correctif : liste blanche de champs (`role`, `email`, `type`, `status`), assainir le filtre, monter Mongoose dans la phase dépendances.
- Dépend de : DEP-01 pour la montée de version.
- Complexité : S pour la liste blanche, M pour la montée Mongoose.
- Test : une query avec un opérateur ne renvoie pas la collection. `?role=user` reste accepté.

### SEC-05 — Document utilisateur renvoyé en clair

- Catégorie : sécurité.
- Description : login, création d’admin et liste renvoient le document Mongoose, donc `mdp` et les jetons stockés.
- Preuve : `user.controller.js:357`, `user.controller.js:275`, `getAll`. `getProfile` retire `mdp` seulement (`371`).
- Impact : le hash et l’OTP en cours sortent du serveur.
- Correctif : DTO stable (`id`, `nom`, `prenom`, `email`, `role`, `isVerified`). Garder `{ token, user }` si le client le lit, mais vider `user` des secrets.
- Dépend de : contrat Flutter. Hypothèse sur les champs lus par l’app.
- Complexité : M.
- Test : la réponse de login n’a pas les clés `mdp`, `otp`, `verificationToken`.

### SEC-06 — Assignation de masse sur le profil

- Catégorie : sécurité.
- Description : `PUT /user/profile` applique tout le corps, y compris `role`. `findByIdAndUpdate` ne hash pas `mdp`.
- Preuve : `user.controller.js:390-404`, schéma `role` enum. Non rejoué en base.
- Impact : un utilisateur authentifié peut tenter de s’attribuer `role: "admin"`. Un nouveau mot de passe peut être stocké sans bcrypt.
- Correctif : liste blanche `nom`, `prenom`, `identifiant`. Mot de passe uniquement via `save()` après validation.
- Complexité : S.
- Test : un `PUT` qui envoie un autre `role` laisse le rôle inchangé. Un changement de `mdp` par le parcours prévu se compare encore avec bcrypt.

### SEC-07 — Attestations lisibles et modifiables par tout compte connecté

- Catégorie : sécurité, API.
- Description : liste, lecture, mise à jour, suppression et PDF de réussite ne comparent pas `studentId` à `req.user.id`.
- Preuve : `attestation.controller.js`, fonctions `getAllAttestations`, `getAttestationById`, `updateAttestation`, `deleteAttestation`, `generatePDF`. Seul `getUserPDFs` filtre (`364`).
- Impact : un étudiant lit ou détruit le dossier d’un autre, ou change `status`.
- Correctif : filtre `studentId: req.user.id` pour le rôle `user`. Le rôle `admin` garde la liste. Un `PUT` étudiant ne peut pas changer `studentId` ni `status`.
- Dépend de : SEC-02, sinon le rôle du JWT n’est pas fiable.
- Complexité : M.
- Test : l’utilisateur A reçoit 404 sur l’id de B. Un admin reçoit 200.

## P1

### SEC-08 — Bannissement et vérification ignorés au login

- Catégorie : authentification.
- Description : le login ne lit pas `isBanned` ni `isVerified`.
- Preuve : `user.controller.js:333-357`. Les champs existent dans le schéma (`78-90`).
- Impact : un compte banni ou non vérifié obtient un JWT.
- Correctif : refuser avant `jwt.sign` si `isBanned` ou si `isVerified` est faux. `addAdmin` ne passe pas par le mail de vérification, donc `isVerified` reste faux pour ces comptes. La règle pour les admins n’est pas tranchée ici.
- Complexité : S une fois la règle admins fixée.
- Test : un utilisateur `isBanned: true` reçoit 403. Un admin créé par `addAdmin` peut ouvrir une session seulement si la règle le dit.

### SEC-09 — Le rôle n’est pas rechargé

- Catégorie : autorisation.
- Description : `adminauth` et les tests du contrôleur lisent `req.user.role` issu du JWT.
- Preuve : `adminauth.js:2-5`, `user.controller.js:238` et `288`.
- Impact : rétrograder un admin en base ne coupe pas ses droits pendant une heure.
- Correctif : `findById` dans `auth.js`, recopier le rôle depuis le document, refuser si banni.
- Dépend de : SEC-08.
- Complexité : S.
- Test : après passage du rôle à `user` en base, l’ancien JWT admin reçoit 403 sur `/admin/total-users`.

### SEC-10 — OTP devinable et non lié au compte

- Catégorie : authentification.
- Description : OTP à 6 chiffres via `Math.random`, recherche par OTP seul, email inconnu signalé par un 400.
- Preuve : `user.controller.js:427-474`.
- Impact : énumération de comptes et prise de contrôle si l’OTP est trouvé pendant les 10 minutes.
- Correctif : tirage cryptographique, lier l’OTP à l’email dans la requête, réponse identique que le compte existe ou non, limiter le débit.
- Complexité : M.
- Test : deux réponses `forgotpassword` ont le même statut. `resetpassword` sans le bon email échoue.

### SEC-11 — PDF publics et chemin disque stocké

- Catégorie : données.
- Description : `public/` est servi sans auth. La demande de stage écrit un PDF et met `status: "Validé"`. Deux PDF sont déjà dans Git.
- Preuve : `index.js:14`, `attestation.controller.js:322-342`, fichiers `public/attestation_de_stage*.pdf`. Contenu des PDF non lu.
- Impact : une URL devinée ou fuitée télécharge le document. Le statut validé court-circuite l’admin.
- Correctif : ne plus versionner les PDF générés, les servir derrière auth, laisser `En attente` tant qu’un admin n’a pas validé. Le produit doit confirmer que la demande de stage est bien auto-validée. Hypothèse produit. Le service statique est vérifié.
- Complexité : M.
- Test : un GET du fichier statique sans jeton répond 401. Le document créé a `status: "En attente"` si c’est la règle retenue.

### API-01 — Génération « Attestation de Réussite » cassée

- Catégorie : défaut.
- Description : `year` est une string, le code appelle `getFullYear`. L’URL suivante utilise `port`, variable absente.
- Preuve : `attestation.model.js:19`, `attestation.controller.js:140` et `149`. Non exécuté.
- Impact : si la ligne 140 lève, le `catch` de `attestation.controller.js:152-156` enverrait 400. Cette réponse n’a pas été produite par un client. Non exécuté.
- Correctif : imprimer `attestation.year` tel quel. Construire l’URL avec le port réel ou un chemin relatif, et enregistrer `pdfPath`.
- Complexité : S.
- Test : un document fixture produit un PDF et un JSON `url` sans lever.

### DEP-01 — Mongoose, Express, jws, nodemailer en retard d’avis

- Catégorie : dépendances.
- Description : versions installées couvertes par des avis critiques ou hauts. Détail dans [dependencies-audit.md](dependencies-audit.md).
- Preuve : `npm audit` du 6 décembre 2026, exit 1, 23 avis. Versions de lockfile : mongoose 8.5.0, express 4.20.0, nodemailer 6.9.15, jsonwebtoken 9.0.2.
- Impact : correctifs de sécurité non présents. L’avis Mongoose croise SEC-04.
- Correctif : phase dédiée, avec tests d’API avant la montée. Pas dans le même changement que SEC-01.
- Complexité : L.
- Test : `npm test` vert sur les parcours compte et attestation, puis `npm audit` ne signale plus mongoose, express, jws et nodemailer aux niveaux critique et haut actuels.

### SEC-12 — `node_modules` versionné, pas de `.gitignore`

- Catégorie : dépôt.
- Description : les dépendances, y compris une DLL bcrypt Windows, sont dans Git. Pas de fichier d’environnement ignoré.
- Preuve : absence de `.gitignore` à la racine. Binaire bcrypt Windows constaté le 5 décembre 2026. Le binaire Mac local n’est pas commité.
- Impact : clones Mac cassés au chargement de bcrypt. Risque de commit d’un `.env` le jour où il existera.
- Correctif : `.gitignore` pour `node_modules/`, `.env`, PDF générés. Install par machine. Le retrait de `node_modules` de l’index est un commit à part, à valider.
- Complexité : M à cause de l’historique déjà poussé.
- Test : clone frais, install, `require("bcrypt")` réussit sur darwin arm64.

## P2

### ARCH-01 — Pas de couche service

- Catégorie : architecture.
- Description : mail, PDF et règles métier sont dans les contrôleurs. Pas de dossier `services/`.
- Preuve : arborescence, [architecture-audit.md](architecture-audit.md).
- Impact : les correctifs P0 touchent des fichiers de plusieurs centaines de lignes. Ce n’est pas une faille en soi.
- Correctif : extraire le mail et les deux PDF seulement quand un correctif dans ces fichiers est déjà couvert par un test.
- Complexité : L. À ne pas mélanger avec SEC-01.
- Test : les mêmes requêtes HTTP qu’avant l’extraction.

### ARCH-02 — Imports morts et paquets inutiles

- Catégorie : qualité.
- Description : imports inutilisés, dépendances jamais requises.
- Preuve : `index.js:3,7,9,11`. `model/attestation.model.js` importe `config/db` sans s’en servir. `axios`, `twilio`, `multer`, `body-parser`, `follow-redirects`, `https` et le paquet npm `crypto` sont absents des `require` applicatifs. `generateOTP` n’est pas appelée. `resetPasswordToken` n’est jamais écrit.
- Impact : surface d’avis plus large (axios, body-parser, follow-redirects).
- Correctif : retirer les imports et les dépendances directes inutiles dans la phase dépendances.
- Complexité : S.
- Test : l’arbre npm ne montre plus ces paquets directs. Le serveur démarre.

### ARCH-03 — Erreurs toutes en 400, objet `error` renvoyé

- Catégorie : API.
- Description : pas de middleware d’erreur. Introuvable, interdit et validation partagent `400`. Le corps contient l’exception.
- Preuve : `auth.js:10,18`, `catch` des trois contrôleurs.
- Impact : le client ne peut pas distinguer les cas. Des messages internes fuient.
- Correctif : 401, 403, 404, 400 selon le cas. Message stable, détail seulement en log serveur.
- Dépend de : le client s’il teste le nombre 400. Hypothèse.
- Complexité : M.
- Test : token absent, réponse 401 et un JSON sans clé `error`.

### API-02 — Activités et compteurs mal calés

- Catégorie : API, base.
- Description : `getUserActivities` projette `name` et `activityLogs`, absents du schéma. `total-clients` compte tout. Le message d’erreur de `getTotalUsers` parle d’administrateurs.
- Preuve : `admin.controller.js:6-9`, `25-31`, `64-66`. Schéma User sans ces champs.
- Impact : la route activités ne peut pas renvoyer ces champs. Le tableau de bord admin mélange les définitions.
- Correctif : projeter `nom`, `prenom`, `email`, `role`. Documenter `total-clients`. Ne pas changer le chemin si le client l’appelle.
- Complexité : S.
- Test : la réponse d’activités contient `nom`. Sur un jeu connu, `total-users` plus `total-admins` égale `total-clients`.

### API-03 — Lien de vérification vers une route absente

- Catégorie : API.
- Description : le HTML de succès pointe vers `http://localhost:3000/login`.
- Preuve : `user.controller.js:218`. Aucune route `/login`. Le login est `POST /user/login`.
- Impact : le lien dans le navigateur répond 404. L’app mobile n’utilise peut-être pas ce lien.
- Correctif : retirer le lien ou le pointer vers l’app. Ne pas inventer une page de login sans demande.
- Complexité : S.
- Test : le HTML ne contient pas ce lien.

### TEST-01 — Aucun test

- Catégorie : qualité.
- Description : pas de fichier de test applicatif. `npm test` quitte 1. Couverture non mesurée, donc non affirmée.
- Preuve : script `test` de `package.json`, aucun `*.test.js` hors `node_modules`, exécution du script en phase 0.
- Impact : les P0 ne peuvent pas être verrouillés.
- Correctif : d’abord des tests d’API sur register, login, `GET /user`, filtre admin, profil, attestation d’un autre utilisateur. Base jetable, jamais `owner`. Rien à mocker pour Gemini : l’intégration est absente.
- Complexité : M pour le premier filet, L pour le parcours PDF.
- Test : `npm test` quitte 0 et échoue si `GET /user` redevient public.

### SEC-13 — Pas de limite de débit

- Catégorie : sécurité.
- Description : login, inscription et OTP n’ont pas de limiteur.
- Preuve : aucun limiteur monté sur les routeurs.
- Impact : essai de mots de passe et d’OTP sans frein applicatif.
- Correctif : limiteur sur ces trois routes. À faire avec SEC-10.
- Complexité : S.
- Test : au-delà du seuil, la réponse est 429.

## P3

### QUAL-01 — Codes, noms, champs morts

- Catégorie : qualité.
- Description : champ `mdp`, commentaire de `getTotalUsers` qui parle d’administrateurs, deux appels `model()` pour le même schéma.
- Preuve : `model/user.model.js:109-111`, `admin.controller.js:24-30`.
- Impact : deux modèles enregistrés. La collection réelle n’a pas été inspectée. Hypothèse : les deux noms visent la même collection.
- Correctif : un seul `mongoose.model("User", userSchema)`. Ne pas renommer `mdp` sans le client.
- Complexité : S pour le double modèle, L pour renommer `mdp`.
- Test : après démarrage, un seul modèle utilisateur est enregistré.

### GAP-01 — Gemini absent

- Catégorie : écart de brief.
- Description : le cahier de phase demande un audit Gemini. Le code n’appelle aucun service d’IA.
- Preuve : [api-audit.md](api-audit.md), section Gemini.
- Impact : aucun quota à régler. Ajouter Gemini serait une fonctionnalité nouvelle, pas une réparation.
- Correctif : aucun dans cette modernisation, sauf si le produit confirme un chatbot à construire.
- Complexité : L si le produit change d’avis.
- Test : sans objet tant que le code n’appelle pas d’API.

## Carte de vérification

| ID | Priorité | Vérifié par lecture | Rejoué à l’exécution |
|---|---|---|---|
| SEC-01 à SEC-07, SEC-09, SEC-12 | P0–P1 | oui | non, sauf l’échec bcrypt du 5 décembre et `npm test` |
| SEC-08, SEC-10, SEC-11, SEC-13 | P1–P2 | oui | non |
| API-01, API-02, API-03 | P1–P2 | oui | non |
| DEP-01 | P1 | `npm audit` exécuté | pas de montée |
| ARCH-01, ARCH-02, ARCH-03 | P2 | oui | non |
| QUAL-01, collection partagée | P3 | double `model()` oui | collection réelle : hypothèse |
| GAP-01 | P3 | absence oui | non |

## Tests à poser avant les correctifs

Infrastructure actuelle : aucune. Pas de runner, pas de base de test, pas de `NODE_ENV`.

Ordre utile, sans les écrire dans cette phase :

1. API : `GET /user` sans jeton, login, profil, filtre admin, attestation d’un autre id.
2. Auth : JWT expiré, rôle admin retiré en base, compte banni.
3. Base : le mot de passe reste un hash bcrypt après mise à jour. Un `PUT` étudiant ne change pas `studentId`.
4. PDF : `generate-pdf` ne jette plus sur une `year` string. Fixture, pas les PDF déjà dans `public/`.
5. Gemini : pas de mock. Il n’y a pas d’appel.

Ne pas lancer ces tests contre `mongodb://localhost:27017/owner`.
