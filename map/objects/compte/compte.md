---
type: object
cluster: compte
universe: live
status: verified
entity: model/user.model.js
---

# Compte

Un compte ESPRIT est le modèle `User`. Lu le 2026-12-08. Login non rejoué sur la base `owner`.

Les réponses du login, du profil, de la mise à jour de profil et de l’ajout d’admin exposent `_id`, `nom`, `prenom`, `cin`, `identifiant`, `email`, `role`, `isBanned` et `isVerified`. `GET /user` renvoie ces mêmes champs : le compte du jeton seul, ou tous les comptes si le rôle stocké est `admin`. Elles n’exposent pas `mdp`, `otp` ni `jwtToken`. Le login refuse `isBanned`. La réinitialisation cherche l’OTP avec l’email du compte, et seulement si `otp` est un entier de 100000 à 999999. Un objet, une chaîne ou un opérateur reçoivent 400 sans modifier le compte. `isVerified` n’est pas un refus de login. Le profil n’accepte que `nom`, `prenom`, `email` et `mdp`. Un `mdp` accepté passe par `save`, donc par le hash. L’inscription publique force `role` à `user`.

## Why this shape

L’email d’école et le hash sont la porte du login. Ce n’est pas un profil de chat. Le détail des champs est dans [database-audit.md](../../../docs/audit/database-audit.md). Les phrases déjà écrites sont dans [CONTEXT.md](../../../CONTEXT.md).

## Shape

- Schéma : `model/user.model.js:7`
- Hash bcrypt si `mdp` change : `model/user.model.js:94-101`. Si `mdp` n’a pas changé, le hook sort à la ligne 96.
- Premier enregistrement `"user"` : `model/user.model.js:109`. Export `"User"` : `model/user.model.js:111`.

## Connected to

- **owns:** les documents via `studentId`
- **owned-by:** aucun
- **joins:** `model/attestation.model.js:12` (`ref: "User"`)
- **looks-like-but-is-not:** un modèle Admin, et un second schéma. Le nom `"user"` et le nom `"User"` partagent un schéma.

## If you change this

- **Hits:** `controller/user.controller.js`, `routers/user.router.js`, le hook `model/attestation.model.js:33`
- **Does not hit:** le dessin PDFKit

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | lit et écrit via `/user` |

## See

- Source: [model/user.model.js](../../../model/user.model.js)
- Audit: [database-audit.md](../../../docs/audit/database-audit.md)
- Findings : [SEC-01](../../../docs/audit/technical-debt.md), [SEC-06](../../../docs/audit/technical-debt.md), [SEC-08](../../../docs/audit/technical-debt.md). Emplacements seulement, pas les valeurs.
