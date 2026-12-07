# Dépendances externes

Inventaire et avis npm : [dependencies-audit.md](../audit/dependencies-audit.md). Ne pas recopier la liste des paquets ni les titres d’avis. `npm audit` n’est pas relancé ici.

Ce que le process appelle, lu dans les `require` applicatifs : Mongo via `config/db.js`, mail via nodemailer dans `controller/user.controller.js:15-21` (valeurs non recopiées), JWT via `auth.js` et `controller/user.controller.js`.

`axios` et `twilio` sont dans `package.json` et ne sont requis par aucun fichier applicatif. Le détail des autres paquets directs non requis est dans l’audit.

Gemini n’est pas une dépendance câblée. Voir [absent.md](absent.md).

Statut : lu dans `package.json` et les `require`.
