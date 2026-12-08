---
type: object
cluster: document
universe: live
status: verified
entity: templates/attestation.pdf
---

# Lettre

La seule lettre chargée par le code est `templates/attestation.pdf`. Lu le 2026-12-07 sur le commit `4c271d9`. Le fichier n’a pas été ouvert.

## Why this shape

La demande de stage remplit un PDF existant. La page « Attestation de Réussite » n’a pas de fichier modèle : c’est PDFKit dans `generatePDF`.

## Shape

- Chargement : `controller/attestation.controller.js:183`
- Le fichier leftover est `templates/demande_stage_template.pdf` : aucun `readFile` applicatif ne le nomme

## Connected to

- **owns:** rien
- **owned-by:** aucun modèle
- **joins:** le processus de demande de stage
- **looks-like-but-is-not:** `templates/demande_stage_template.pdf` (leftover), et les PDF déjà commités dans `public/` (leftover, non ouverts)

## If you change this

- **Hits:** `generateStageRequestPDF`
- **Does not hit:** `generatePDF`

## Surfaces

| Surface | Role |
|---|---|
| `public/` | reçoit le fichier écrit. `/public` et `/favicon.ico` exigent un jeton (`index.js`) |

## See

- Source: [controller/attestation.controller.js](../../../controller/attestation.controller.js)
- Audit: [api-audit.md](../../../docs/audit/api-audit.md)
