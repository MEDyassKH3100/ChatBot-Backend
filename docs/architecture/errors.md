# Erreurs

Le constat est [architecture-audit.md](../audit/architecture-audit.md) et le finding `ARCH-03` dans [technical-debt.md](../audit/technical-debt.md).

Les `catch` répondent avec un message stable, sans l’objet `error`. Un corps au-dessus de 100 Ko reçoit 413. Le 401 de `GET /user` sans jeton et le 403 d’une attestation d’un autre compte restent distincts.

Pour la réussite PDF, le `catch` de `generatePDF` répond 400 avec ce message stable. API-01 reste ouvert : l’année chaîne et l’URL ne sont pas corrigées.

Statut : lu dans `index.js` et les contrôleurs. Les réponses n’ont pas été provoquées par un client.
