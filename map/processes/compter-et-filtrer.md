---
type: process
status: verified
consumes: [../objects/garde/jeton.md, ../objects/compte/compte.md, ../objects/document/document.md]
produces: [../objects/compte/compte.md, ../objects/document/document.md]
---

# Compter et filtrer

Les routes de `routers/admin.router.js` comptent ou filtrent. Lu le 2026-12-07 sur le commit `4c271d9`. HTTP non rejoué.

## Input → Movement → Output

Entrée : un jeton admin, et pour les filtres la query string. Mouvement : `countDocuments` ou `find`. Sortie : un nombre ou une liste JSON.

## Why this shape

`filterUsers` ne garde que le scalaire `role`. `filterAttestations` ne garde que le scalaire `type`. Une query qui contient un opérateur répond 400. Le finding [SEC-04](../../docs/audit/technical-debt.md) est corrigé dans le code. Ne pas coller le paragraphe du finding.

## Steps

1. Compteurs : `routers/admin.router.js:6-11`.
2. Activités : `routers/admin.router.js:12`.
3. Filtres : `routers/admin.router.js:13-14`.

## If you change this

- **Hits:** `controller/admin.controller.js`
- **Does not hit:** `generatePDF`

## Surfaces

| Surface | Role |
|---|---|
| client HTTP | appelle `GET /admin/...` |

## See

- Objects: [Compte](../objects/compte/compte.md), [Document](../objects/document/document.md)
- Source: `controller/admin.controller.js`
- Finding : [SEC-04](../../docs/audit/technical-debt.md). `req.query` passe à `find`. L’effet en base n’a pas été exécuté.
