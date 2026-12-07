---
type: process
status: verified
consumes: [../objects/garde/jeton.md, ../objects/compte/compte.md]
produces: [../objects/document/document.md]
---

# Déposer une réclamation

`POST /attestation` crée une `Attestation`. Lu le 2026-12-07 sur le commit `4c271d9`. HTTP non rejoué.

## Input → Movement → Output

Entrée : un jeton et un corps. Mouvement : `createAttestation` (`attestation.controller.js:11`). Sortie : un document dont `status` est le littéral `En attente`.

## Why this shape

`status` est fixé à `"En attente"` à la ligne 21. Le corps ne le remplace pas. `type` vient de `req.body.type`, sinon `Reclamation` (ligne 18). Le hook réécrit `fullName` depuis le compte, parce que le jeton n’a que `id` et `role`.

## Steps

1. `routers/attestation.route.js:9` monte `POST /` avec `auth`.
2. `model/attestation.model.js:33` charge le compte et pose `fullName`.

## If you change this

- **Hits:** `controller/attestation.controller.js`, [Document](../objects/document/document.md)
- **Does not hit:** [Lettre](../objects/document/lettre.md)

`GET /attestation` n’est pas un autre verbe. L’absence de contrôle de propriétaire est le finding `SEC-07` dans [technical-debt.md](../../docs/audit/technical-debt.md).

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | appelle `POST /attestation` |

## See

- Objects: [Document](../objects/document/document.md)
- Source: `controller/attestation.controller.js`
