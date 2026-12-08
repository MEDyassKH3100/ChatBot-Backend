---
type: object
cluster: garde
universe: live
status: verified
entity: auth.js
---

# Jeton

La garde est un JWT `{ id, role }` d’une heure, algorithme HS256. Ce n’est pas une collection. Le secret vient de `JWT_SECRET`. Lu le 2026-12-08.

## Why this shape

Le rôle voyage dans le jeton. `adminauth.js` relit le rôle stocké avant d’ouvrir une route admin. `addAdmin` et `banUser` font la même relecture. Changer cette forme change toutes les routes qui montent `auth`.

## Shape

- Signature : `controller/user.controller.js:364-370`. Ne pas recopier le second argument.
- Vérification : `auth.js:22`, limitée à HS256. Réponse 400 : `auth.js:18` et `auth.js:26`.
- Rôle : `adminauth.js` relit `User.role`. Un `req.user` absent lève `TypeError` avant la requête. Le 400 « administrateur » suit un rôle stocké autre que `admin`.

## Connected to

- **owns:** rien
- **owned-by:** [Compte](../compte/compte.md), qui porte `jwtToken`
- **joins:** chaque routeur qui fait `require("../auth")` ou `require("./auth")`
- **looks-like-but-is-not:** une session Mongo. Le champ `jwtToken` est un stockage, pas la vérification.

## If you change this

- **Hits:** `routers/user.router.js`, `routers/attestation.route.js`, `routers/admin.router.js`, `adminauth.js`
- **Does not hit:** le `pre("save")` du mot de passe

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | envoie `Authorization: Bearer` |

## See

- Source: [auth.js](../../../auth.js)
- Audit: [security-audit.md](../../../docs/audit/security-audit.md)
- Findings : [SEC-02](../../../docs/audit/technical-debt.md), [SEC-09](../../../docs/audit/technical-debt.md), [SEC-14](../../../docs/technical-debt/inventory.md). Le secret n’est pas recopié ici.

Aucune requête POST /user/login n'a été envoyée pendant cette documentation. Lecture seule.
