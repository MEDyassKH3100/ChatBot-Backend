# Architecture actuelle

API Express à la racine. `index.js:2` charge `config/db.js`. `index.js:14` sert `public/` à la racine. `index.js:18` sert aussi `/public`. `index.js:25-27` monte `/user`, `/attestation` et `/admin`. `index.js:28` écoute le port 3000. Il n’y a pas de dossier `services/`.

Cette page décrit le code lu. Elle ne recopie pas les rapports. La proposition cible est un autre fichier : [target.md](target.md).

| Question | Où lire |
|---|---|
| Synthèse | [executive-summary.md](../audit/executive-summary.md) |
| Composants | [architecture-audit.md](../audit/architecture-audit.md) |
| Routes | [api.md](api.md) |
| Modèles | [data.md](data.md) |
| JWT et accès | [auth.md](auth.md) |
| Erreurs | [errors.md](errors.md) |
| Dépendances | [dependencies.md](dependencies.md) |
| Findings | [technical-debt.md](../audit/technical-debt.md) |
| Conversation et Gemini | [absent.md](absent.md) |

Carte : [map/AGENTS.md](../../map/AGENTS.md). Noms : [CONTEXT.md](../../CONTEXT.md).

Limites, inchangées : aucun appel HTTP n’a été rejoué ; le contenu des PDF n’a pas été ouvert. Un fait tenu pour lu l’est par lecture du source au commit `4c271d9`. Il n’est pas tenu pour rejoué.
