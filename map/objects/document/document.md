---
type: object
cluster: document
universe: live
status: verified
entity: model/attestation.model.js
---

# Document

Un document stocké est une `Attestation`. Lu le 2026-12-07 sur le commit `4c271d9`. Aucun insert rejoué.

## Why this shape

Le statut et le type sont des chaînes que les compteurs admin comparent telles quelles. Réclamation et demande de stage ne sont pas des modèles. Un compte voit ses attestations. Un autre compte reçoit 403. Un admin n’y accède qu’après relecture du rôle stocké. La mise à jour ignore `status`, `studentId` et `pdfPath`. Champs : [database-audit.md](../../../docs/audit/database-audit.md).

## Shape

- `studentId` vers `User` : `model/attestation.model.js:10-13`, `ref` à la ligne 12
- `year` est une string : `model/attestation.model.js:19`
- `status` : `model/attestation.model.js:21-25`
- `fullName` réécrit depuis le compte : `model/attestation.model.js:33-38`

## Connected to

- **owns:** rien
- **owned-by:** [Compte](../compte/compte.md)
- **joins:** `studentId`
- **looks-like-but-is-not:** une collection Reclamation

## If you change this

- **Hits:** `controller/attestation.controller.js`, les `countDocuments` de `controller/admin.controller.js`
- **Does not hit:** le hash `mdp`

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | écrit via `/attestation` |

## See

- Source: [model/attestation.model.js](../../../model/attestation.model.js)
- Audit: [database-audit.md](../../../docs/audit/database-audit.md)
- Finding : [SEC-07](../../../docs/audit/technical-debt.md). La liste filtre `studentId`, sauf rôle `admin` relu en base. Lecture, mise à jour, suppression et `generatePDF` répondent 403 à un autre compte, avant `new PDFKit()`. L’année est imprimée telle quelle. L’URL de réussite utilise l’hôte de la requête. La création pose `studentId` depuis le jeton. La mise à jour ignore `status`, `studentId` et `pdfPath`.
