---
type: process
status: verified
consumes: [../objects/compte/compte.md]
produces: [../objects/compte/compte.md]
---

# Inscrire

`POST /user` crée un compte. Lu le 2026-12-07 sur le commit `4c271d9`. HTTP non rejoué.

## Input → Movement → Output

Entrée : JSON sans jeton. Mouvement : `register`. Sortie : un document User et un mail.

## Why this shape

Le hash est dans le `pre("save")`. L’inscription passe par `save`. Le profil, lui, passe par `findByIdAndUpdate`. Les deux ne sont pas le même mouvement.

## Steps

1. `routers/user.router.js:7` monte `POST /` sans `auth`.
2. Le hash est `model/user.model.js:94-101`.

## If you change this

- **Hits:** `controller/user.controller.js`, `model/user.model.js`
- **Does not hit:** `auth.js`

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | appelle `POST /user` |

## See

- Objects: [Compte](../objects/compte/compte.md)
- Source: `controller/user.controller.js`
- Audit: [technical-debt.md](../../docs/audit/technical-debt.md)
