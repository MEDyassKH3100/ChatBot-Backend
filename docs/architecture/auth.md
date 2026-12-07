# Authentification

Le détail des accès est dans [security-audit.md](../audit/security-audit.md). Ne pas copier ici le secret ni l’adresse mail.

`auth.js:6-10` refuse un jeton absent par un 400. `auth.js:14` vérifie le jeton et pose `req.user`. `auth.js:18` répond 400 si la vérification échoue. `adminauth.js:3` compare `req.user.role` au littéral `admin`. Le 400 est à la ligne 4. Ce fichier ne relit pas Mongo.

La signature est `controller/user.controller.js:347-352` : payload `{ id, role }`, durée `1h`. Le second argument n’est pas recopié.

`login` (`user.controller.js:333`) ne lit ni `isBanned` ni `isVerified`.

Statut : lu dans ces fichiers. `POST /user/login` n’a pas été envoyé.
