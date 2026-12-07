---
type: process
status: verified
consumes: [../objects/garde/jeton.md]
produces: [../objects/garde/jeton.md]
---

# Exiger un admin

`adminauth.js` compare le rôle du jeton à `admin`. Lu le 2026-12-07 sur le commit `4c271d9`. HTTP non rejoué.

## Input → Movement → Output

Entrée : `req.user` déjà posé. Mouvement : comparaison de chaîne. Sortie : `next()`, ou un 400.

## Why this shape

Il n’y a pas de `findById` dans ce fichier. Le finding est `SEC-09` dans [technical-debt.md](../../docs/audit/technical-debt.md).

## Steps

1. `adminauth.js:3` fait la comparaison. Le 400 est à la ligne 4.
2. `routers/admin.router.js:6-14` monte `auth` puis `adminauth` sur chaque route admin.

## If you change this

- **Hits:** `routers/admin.router.js`
- **Does not hit:** `model/user.model.js`

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | appelle `/admin` avec un jeton |

## See

- Objects: [Jeton](../objects/garde/jeton.md)
- Source: `adminauth.js`
