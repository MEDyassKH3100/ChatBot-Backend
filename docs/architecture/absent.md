# Ce qui n’est pas dans ce dépôt

## Cycle de conversation et de messages

Aucun fichier applicatif ne crée, ne liste ni ne met à jour une conversation ou un message. Il n’y a pas de modèle Message ni Conversation.

Réclamation n’est pas ce cycle. C’est une `Attestation` dont `type` vaut `Reclamation` par défaut, créée par `POST /attestation` (`routers/attestation.route.js:9`, `createAttestation` à `attestation.controller.js:11`).

## Gemini

Recherche statique déjà consignée : [api-audit.md](../audit/api-audit.md), finding [GAP-01](../audit/technical-debt.md). Pas de `require` vers `@google/generative-ai`. Pas de client Gemini dans le JavaScript applicatif.

Cette page ne décrit pas une intégration à construire. Un chatbot serait une fonctionnalité nouvelle, décidée dans [target.md](target.md), pas un correctif.

Statut : ghost. Non rejoué en HTTP, parce qu’il n’y a pas de route à appeler. Vérifié par lecture des `require` et des modèles, le 2026-12-07, commit de source `4c271d9`.
