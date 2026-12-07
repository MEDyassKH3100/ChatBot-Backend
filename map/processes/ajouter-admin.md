---
type: process
status: verified
consumes: [../objects/garde/jeton.md, ../objects/compte/compte.md]
produces: [../objects/compte/compte.md]
---

# Ajouter un admin

`POST /user/admin` crée un compte `role: "admin"`. Lu le 2026-12-07 sur le commit `4c271d9`. HTTP non rejoué.

## Input → Movement → Output

Entrée : un jeton et un corps. Mouvement : `addAdmin` (`user.controller.js:236`). Sortie : le nouveau document.

## Why this shape

La route monte `auth`, pas `adminauth`. Le contrôleur relit `req.user.role` dans le jeton. `routers/user.router.js:11`.

## Steps

1. `routers/user.router.js:11`.
2. `exports.addAdmin` dans `controller/user.controller.js`.

## If you change this

- **Hits:** `controller/user.controller.js`, [Compte](../objects/compte/compte.md)
- **Does not hit:** `routers/admin.router.js`

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | appelle `POST /user/admin` |

## See

- Objects: [Jeton](../objects/garde/jeton.md)
- Source: `controller/user.controller.js`
