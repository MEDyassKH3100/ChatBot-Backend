# Authentification et autorisation

Détail et preuves : [security-audit.md](../audit/security-audit.md). Cette page ne recopie pas le secret ni l’adresse mail. Lecture seule. `POST /user/login` n’a pas été envoyé.

## Identité

- Inscription : `POST /user` sans garde (`user.router.js:7`). Le hash bcrypt est dans `user.model.js:94-101`, seulement si `mdp` change.
- Login : `user.controller.js:333`. Compare bcrypt (ligne 342), signe `{ id, role }` pour `1h` (lignes 347-352), sauve `jwtToken`, renvoie `{ token, user }`. Ne lit ni `isBanned` ni `isVerified`. [SEC-08](../audit/technical-debt.md).
- Le document renvoyé inclut le hash. [SEC-05](../audit/technical-debt.md).
- Profil : `findByIdAndUpdate` avec `req.body` (`user.controller.js:400-404`). Ce chemin saute `pre("save")`. Le corps peut porter `role`. [SEC-06](../audit/technical-debt.md).
- Email : `GET /user/verifyemail/:token`. Le lien HTML vise `/login`, route absente. [API-03](../audit/technical-debt.md).
- OTP : calculé puis cherché sans email. [SEC-10](../audit/technical-debt.md).

## Jeton

`auth.js:14` appelle `jwt.verify` sans liste `algorithms`. Le secret est le même littéral qu’à la signature. [SEC-02](../audit/technical-debt.md). Un JWT signé n’est pas chiffré : `id` et `role` sont lisibles par quiconque tient le jeton.

`adminauth.js` ne recharge pas le compte. Un rôle changé en base reste celui du jeton jusqu’à l’expiration. [SEC-09](../audit/technical-debt.md).

Rien dans `auth.js` ne compare le jeton présenté à `user.jwtToken`. Vider ce champ ne révoque pas un jeton encore valable.

## Autorisation

`GET /user` n’a pas de garde et renvoie tous les comptes. [SEC-03](../audit/technical-debt.md).

Les lectures, mises à jour, suppressions et `generatePDF` ne vérifient pas le propriétaire. La création pose `studentId` depuis le jeton. [SEC-07](../audit/technical-debt.md).

Statut de cette page : `CONFIRMED` pour la forme du code. Exploitation HTTP : `NOT VERIFIED`.
