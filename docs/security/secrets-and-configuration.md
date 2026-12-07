# Secrets et configuration

Les valeurs ne sont pas recopiées. Les emplacements suffisent à les retrouver, donc à les révoquer. Preuve longue : [security-audit.md](../audit/security-audit.md).

| Catégorie | Emplacement | Exposition |
|---|---|---|
| Adresse et mot de passe du transport mail | `controller/user.controller.js:15-21` | En dur dans le fichier suivi. Déjà dans l’historique Git. [SEC-01](../audit/technical-debt.md) |
| Secret de signature JWT | `controller/user.controller.js:347-352` et `auth.js:14` | Même littéral, statique. [SEC-02](../audit/technical-debt.md) |
| Jeton émis, écrit dans les logs | `controller/user.controller.js:356` | Journal du process au login |
| Document sauvé, écrit dans les logs | `controller/user.controller.js:411` | `updateProfile` journalise l’utilisateur, hash compris |
| Fichier d’environnement | absent à la racine | Pas de `.env`, pas de `.env.example`, pas de `.gitignore` |
| Variables | aucun `process.env` dans le JavaScript applicatif | La config ne peut pas sortir du dépôt |

Retirer le mot de passe du fichier sans le révoquer chez le fournisseur le laisse dans Git. [SEC-12](../audit/technical-debt.md) : `node_modules` est versionné.

Statut : `CONFIRMED` par lecture du fichier et de l’index Git. Les valeurs n’ont pas été rejouées contre le fournisseur mail.
