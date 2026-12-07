---
type: process
status: verified
consumes: [../objects/garde/jeton.md]
produces: [../objects/garde/jeton.md]
---

# Vérifier le jeton

`auth.js` accepte ou refuse l’en-tête Bearer. Lu le 2026-12-07 sur le commit `4c271d9`. HTTP non rejoué.

## Input → Movement → Output

Entrée : `Authorization`. Mouvement : `jwt.verify`. Sortie : `req.user`, ou un JSON 400.

## Why this shape

Le middleware ne recharge pas le compte. Un rôle changé en base reste l’ancien jusqu’au prochain login.

## Steps

1. `auth.js:6-10` refuse l’absence de jeton par un 400.
2. `auth.js:14-15` vérifie et pose `req.user`.

## If you change this

- **Hits:** les trois routeurs
- **Does not hit:** bcrypt

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | envoie le header |

## See

- Objects: [Jeton](../objects/garde/jeton.md)
- Source: `auth.js`
