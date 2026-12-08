---
type: process
status: verified
consumes: [../objects/compte/compte.md]
produces: [../objects/compte/compte.md]
---

# Réinitialiser le mot de passe

`POST /user/forgotpassword` puis `POST /user/resetpassword`. Lu le 2026-12-07 sur le commit `4c271d9`. HTTP non rejoué.

## Input → Movement → Output

Entrée : un email, puis un OTP. Mouvement : `forgotPassword` (`user.controller.js:427`), puis `resetPassword` (`user.controller.js:466`). Sortie : un `mdp` remplacé.

## Why this shape

`generateOTP` (`controller/user.controller.js:11-13`) n’est appelée par aucune route. L’OTP du parcours oubli est un autre calcul. Le finding est `SEC-10` dans [technical-debt.md](../../docs/audit/technical-debt.md). Cette fiche ne décrit pas un correctif.

## Steps

1. `routers/user.router.js:26` et `:29` montent les deux routes sans `auth`.
2. `resetPassword` refuse un `otp` qui n’est pas un entier de 100000 à 999999, puis cherche le compte par email et par cet entier. Finding SEC-16.

## If you change this

- **Hits:** `controller/user.controller.js`
- **Does not hit:** `auth.js`

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | envoie l’email puis l’OTP |

## See

- Objects: [Compte](../objects/compte/compte.md)
- Source: `controller/user.controller.js`
