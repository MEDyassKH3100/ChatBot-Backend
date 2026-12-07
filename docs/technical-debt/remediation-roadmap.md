# Feuille de route

Proposition d’ordre. Aucune étape n’est un commit de code. Les composants touchés sont ceux de la carte : [compte](../../map/objects/compte/compte.md), [document](../../map/objects/document/document.md), [jeton](../../map/objects/garde/jeton.md).

## 1. Secrets

- Findings : SEC-01, SEC-02. SEC-14 est P2 et part dans le même changement, sans changer de rang.
- Résultat attendu : plus de littéral d’auth dans le contrôleur ni dans `auth.js`. L’ancien secret mail est révoqué chez le fournisseur.
- Composants : compte, jeton, `controller/user.controller.js`.
- Tests : recherche du littéral absente du fichier ; un jeton signé avec l’ancien secret est refusé. Le rejeu mail est manuel, hors de ce dépôt.
- Dépendances : accès au compte mail. Complexité : S.
- Ordre : avant tout autre changement, parce que le secret est déjà dans Git.

## 2. Gardes et propriété

- Findings : SEC-03, SEC-05, SEC-06, SEC-07, SEC-08, SEC-09.
- Résultat attendu : `GET /user` exige un jeton ; le login et le profil ne renvoient pas `mdp` ; le corps du profil ne fixe pas `role` ; une attestation vérifie `studentId` ; `updateAttestation` n’accepte pas `status`, `studentId` ni `pdfPath` depuis `req.body` (`attestation.controller.js:64-67`) ; le login lit `isBanned` ; le rôle admin est relu.
- Composants : compte, document, jeton.
- Tests : base jetable, pas `owner`. Un compte A ne lit pas le document de B.
- Dépendances : le client n’est pas dans le dépôt. Changer la forme de `login` peut le casser. Complexité : S pour chaque garde, M ensemble.
- Ordre : après les secrets, avant les filtres.

## 3. Filtres

- Finding : SEC-04.
- Résultat attendu : `find` reçoit une liste blanche.
- Composant : [compter-et-filtrer](../../map/processes/compter-et-filtrer.md).
- Test : une query avec un opérateur est refusée.
- Dépendances : SEC-09, sinon le filtre reste accessible à un jeton admin périmé. Complexité : S.

## 4. Données exposées et PDF

- Findings : SEC-10, SEC-11, API-01.
- Résultat attendu : OTP lié au compte ; PDF hors de `public/` anonyme ; `year` string ne jette plus.
- Composants : compte, document, [lettre](../../map/objects/document/lettre.md).
- Tests : fixture, pas les PDF déjà commités. PDF non ouverts comme preuve aujourd’hui.
- Dépendances : SEC-01 pour le mail d’OTP. Complexité : M.

## 5. Versions et structure

- Findings : TEST-01, DEP-01, SEC-12, SEC-13, ARCH-02, ARCH-03, API-02, API-03, ARCH-01.
- Résultat attendu : une suite qui échoue si les gardes régressent, puis seulement les montées de version. `node_modules` sort de Git. Pas de dossier `services/` tant que les gardes ne sont pas en place.
- Dépendances : les étapes 1 à 3. Complexité : L.
- SEC-15, QUAL-01, GAP-01 restent en dehors de cette route. Gemini n’a pas de tâche.
