---
type: process
status: verified
consumes: [../objects/document/document.md, ../objects/garde/jeton.md]
produces: [../objects/document/document.md]
---

# Écrire l’attestation de réussite

`POST /attestation/generate-pdf/:id` dessine un PDF avec PDFKit. Lu le 2026-12-07 sur le commit `4c271d9`. Aucun PDF n’a été généré pendant cette tâche.

## Input → Movement → Output

Entrée : un id et un jeton. Mouvement : `generatePDF` (`attestation.controller.js:96`). Sortie attendue par le code : un fichier sous `public/`. Cette sortie n’a pas été produite ici.

## Why this shape

`year` est une string (`model/attestation.model.js:19`) et la ligne 140 appelle `getFullYear`. La ligne 149 utilise `port`, qui n’est pas déclaré dans ce contrôleur. Le `catch` aux lignes 152-156 enverrait 400 si la ligne 140 lève. Cette réponse n’a pas été produite par un client. Le finding est `API-01` dans [technical-debt.md](../../docs/audit/technical-debt.md).

## Steps

1. `routers/attestation.route.js:24` monte la route avec `auth`.
2. `controller/attestation.controller.js:140` et `:149` portent les deux lectures ci-dessus.

## If you change this

- **Hits:** `controller/attestation.controller.js`
- **Does not hit:** `templates/attestation.pdf`

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | appelle `POST /attestation/generate-pdf/:id` |

## See

- Objects: [Document](../objects/document/document.md)
- Source: `controller/attestation.controller.js`
