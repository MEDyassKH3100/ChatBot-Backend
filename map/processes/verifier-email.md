---
type: process
status: verified
consumes: [../objects/compte/compte.md]
produces: [../objects/compte/compte.md]
---

# Vérifier l’email

`GET /user/verifyemail/:token` pose `isVerified`. Lu le 2026-12-07 sur le commit `4c271d9`. HTTP non rejoué.

## Input → Movement → Output

Entrée : un jeton de vérification dans l’URL. Mouvement : `verifyEmail` (`user.controller.js:136`). Sortie : HTML.

## Why this shape

Le lien « Se connecter » de cet HTML vise `http://localhost:3000/login` (`user.controller.js:218`). Cette route n’existe pas. Le finding est `API-03` dans [technical-debt.md](../../docs/audit/technical-debt.md). Ne pas recopier le paragraphe.

## Steps

1. `routers/user.router.js:32` monte la route sans `auth`.
2. `exports.verifyEmail` met à jour `isVerified`.

## If you change this

- **Hits:** `controller/user.controller.js`
- **Does not hit:** `adminauth.js`

## Surfaces

| Surface | Role |
|---|---|
| navigateur | ouvre le lien du mail |

## See

- Objects: [Compte](../objects/compte/compte.md)
- Source: `controller/user.controller.js`
