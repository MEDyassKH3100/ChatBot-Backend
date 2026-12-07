# Carte du backend

API Express d’attestations ESPRIT. Pas un chatbot. Les rapports longs restent dans `docs/audit/`. Ouvrir une fiche, puis sa section See. Ne pas charger `docs/audit/` en entier.

## Collisions

| Quand on dit | C’est |
|---|---|
| Compte | modèle `User`. Premier `model("user")` à `model/user.model.js:109`. Export `mongoose.model("User")` à la ligne 111. |
| Réclamation | `Attestation.type` égal à `Reclamation`. Pas un modèle. |
| Demande de stage | `Attestation.type` égal à `Attestation de Stage` |
| Garde | `auth.js` plus la signature dans `controller/user.controller.js:347` |

## Route

| Groupe | Fiche |
|---|---|
| compte | [compte.md](objects/compte/compte.md) |
| document | [document.md](objects/document/document.md) |
| lettre | [lettre.md](objects/document/lettre.md) |
| garde | [jeton.md](objects/garde/jeton.md) |

Verbes : le dossier [processes/](processes/). Impact : [effects/CONTEXT.md](effects/CONTEXT.md).

Absence de conversation et de Gemini : [absent.md](../docs/architecture/absent.md). Architecture lue : [current.md](../docs/architecture/current.md). Proposition : [target.md](../docs/architecture/target.md).
