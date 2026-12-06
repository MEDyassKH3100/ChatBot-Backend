# Carte du backend

API Express d’attestations ESPRIT. Pas un chatbot. Les rapports longs restent dans `docs/audit/`. Ouvrir une fiche, puis sa section See. Ne pas charger `docs/audit/` en entier.

## Collisions

| Quand on dit | C’est |
|---|---|
| Compte | modèle `User`, et le second `model("user")` dans `model/user.model.js:109` |
| Réclamation | `Attestation.type` égal à `Reclamation`. Pas un modèle. |
| Demande de stage | `Attestation.type` égal à `Attestation de Stage` |
| Garde | `auth.js` plus la signature dans `controller/user.controller.js:347` |

## Route

| Groupe | Fiche |
|---|---|
| compte | `objects/compte/compte.md` |
| document | `objects/document/document.md` |
| lettre | `objects/document/lettre.md` |
| garde | `objects/garde/jeton.md` |

Les verbes seront sous `processes/`. L’impact sera `effects/CONTEXT.md`. Tant que ces fichiers n’existent pas, ces deux chemins restent des backticks.
