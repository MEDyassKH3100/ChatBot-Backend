---
type: process
status: verified
consumes: [../objects/document/lettre.md, ../objects/document/document.md, ../objects/garde/jeton.md]
produces: [../objects/document/document.md]
---

# Écrire la demande de stage

`POST /attestation/generate-stage-request-pdf` remplit `templates/attestation.pdf` et pose `status` `Validé`. Lu le 2026-12-07 sur le commit `4c271d9`. PDF non ouvert, non régénéré.

## Input → Movement → Output

Entrée : un jeton et le corps de la demande. Mouvement : `generateStageRequestPDF` (`attestation.controller.js:160`). Sortie : un fichier sous `public/` et un document `Validé`.

## Why this shape

Le statut passe à `Validé` à la ligne 336, dans le même mouvement que l’écriture. Il n’y a pas d’étape admin entre les deux. Ne pas décrire les octets du PDF.

## Steps

1. `routers/attestation.route.js:27-31` monte la route avec `auth`.
2. `controller/attestation.controller.js:183` lit `templates/attestation.pdf`.

## If you change this

- **Hits:** [Lettre](../objects/document/lettre.md), `controller/attestation.controller.js`
- **Does not hit:** `generatePDF`

## Surfaces

| Surface | Role |
|---|---|
| `public/` | sert le fichier sans auth (`index.js:14` et `index.js:18`) |

## See

- Objects: [Lettre](../objects/document/lettre.md)
- Source: `controller/attestation.controller.js`
