---
type: process
status: verified
consumes: [../objects/compte/compte.md]
produces: [../objects/garde/jeton.md]
---

# Ouvrir une session

`POST /user/login` compare le mot de passe et signe un jeton. Lu le 2026-12-07 sur le commit `4c271d9`. La requête n'a pas été envoyée.

## Input → Movement → Output

Entrée : `email` et `mdp`. Mouvement : `login` (`user.controller.js:333`). Sortie : `{ token, user }` et un `jwtToken` sauvé.

## Why this shape

`isBanned` et `isVerified` ne sont pas lus ici. Le finding est `SEC-08` dans [technical-debt.md](../../docs/audit/technical-debt.md). Ne pas recopier le paragraphe. Ne pas copier le secret de signature.

## Steps

1. `routers/user.router.js:17` monte `POST /login` sans `auth`.
2. `controller/user.controller.js:342` compare avec bcrypt.
3. `controller/user.controller.js:347` signe le jeton.

## If you change this

- **Hits:** [Jeton](../objects/garde/jeton.md), `controller/user.controller.js`
- **Does not hit:** `adminauth.js`

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | appelle `POST /user/login` |

## See

- Objects: [Compte](../objects/compte/compte.md), [Jeton](../objects/garde/jeton.md)
- Source: `controller/user.controller.js`
