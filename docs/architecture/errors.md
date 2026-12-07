# Erreurs

Le constat est [architecture-audit.md](../audit/architecture-audit.md) et le finding `ARCH-03` dans [technical-debt.md](../audit/technical-debt.md).

`index.js` n’enregistre pas de middleware d’erreur à quatre arguments. Les `catch` des contrôleurs répondent surtout `400`. Cette page ne liste pas chaque `catch`.

Pour la réussite PDF, le `catch` de `generatePDF` est `attestation.controller.js:152-156`. Il enverrait 400 si la ligne 140 lève. Cette réponse n’a pas été produite par un client.

Statut : lu dans `index.js` et les contrôleurs. Les réponses n’ont pas été provoquées par un client.
