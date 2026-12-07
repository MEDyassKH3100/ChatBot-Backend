---
type: process
status: verified
consumes: [../objects/garde/jeton.md, ../objects/compte/compte.md]
produces: [../objects/compte/compte.md]
---

# Bannir

`PUT /user/ban/:userId` pose `isBanned`. Lu le 2026-12-07 sur le commit `4c271d9`. HTTP non rejoué.

## Input → Movement → Output

Entrée : un jeton et un id. Mouvement : `banUser` (`user.controller.js:286`). Sortie : le compte mis à jour. Le routeur ne monte pas l’inverse.

## Why this shape

Même garde que l’ajout d’admin : `auth` seulement, rôle relu dans le contrôleur. `routers/user.router.js:14`. Le login ne consulte pas `isBanned` (`SEC-08`). `banUser` passe par `save()`. Le hook de hash sort tout de suite si `mdp` n’a pas changé (`user.model.js:95-96`).

## Steps

1. `routers/user.router.js:14`.
2. `exports.banUser` pose `isBanned: true`.

## If you change this

- **Hits:** `controller/user.controller.js`
- **Does not hit:** [Ouvrir une session](ouvrir-session.md), qui ne lit pas `isBanned`

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | appelle `PUT /user/ban/:userId` |

## See

- Objects: [Compte](../objects/compte/compte.md)
- Source: `controller/user.controller.js`
