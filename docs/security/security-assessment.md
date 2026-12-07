# Évaluation de sécurité

Grille lue dans le source le 7 décembre 2026. Les pages de détail sont à côté. Les rapports de la phase 1 restent la preuve. Aucun appel HTTP. Aucun PDF ouvert.

| Domaine | Statut | Où |
|---|---|---|
| Authentication | `CONFIRMED` | [authentication-authorization.md](authentication-authorization.md). Login, inscription, email, OTP |
| Password | `CONFIRMED` | Hash dans `pre("save")` seulement. Profil via `findByIdAndUpdate` |
| Authorization | `CONFIRMED` | Rôle dans le jeton. Propriété des documents absente, sauf `GET /my-pdfs`. [SEC-07](../audit/technical-debt.md) |
| JWT | `CONFIRMED` | Secret statique, durée `1h`, pas de liste `algorithms`. [SEC-02](../audit/technical-debt.md) |
| Input | `CONFIRMED` | Schémas à l’écriture. `req.body` entier sur le profil |
| NoSQL | `CONFIRMED` pour le code, `NOT VERIFIED` pour l’effet en base | [input-validation-mongodb.md](input-validation-mongodb.md). [SEC-04](../audit/technical-debt.md) |
| MongoDB réseau et TLS | `NOT VERIFIED` | Pas de config d’infra dans le dépôt. URL en dur, `config/db.js:4` |
| CORS | `CONFIRMED` absent | Pas de `cors(`. Sans effet prouvé sur un client natif absent du dépôt. Pas un contournement d’auth à lui seul |
| Helmet et en-têtes | `CONFIRMED` absents | Pas de `helmet`. L’absence seule n’est pas un P0 |
| Taille de corps | `NOT VERIFIED` | `express.json()` sans limite explicite, `index.js:21`. Défaut d’Express 4 non mesuré |
| Rate limiting | `CONFIRMED` absent | [SEC-13](../audit/technical-debt.md). Login, inscription, OTP |
| Secrets | `CONFIRMED` | [secrets-and-configuration.md](secrets-and-configuration.md). Valeurs non recopiées |
| Dependencies | `CONFIRMED` pour le rapport d’avis | [dependency-security.md](dependency-security.md). Atteignabilité : seulement là où un `require` existe |
| Upload | `NOT APPLICABLE` | `multer` est dans `package.json` et n’est requis par aucune route |
| Gemini | `NOT IMPLEMENTED` | Aucune occurrence dans le JavaScript hors `node_modules`. [absent.md](../architecture/absent.md). [GAP-01](../audit/technical-debt.md). Le [README.md](../../README.md) décrit les comptes et les attestations, pas un client Gemini |

Services externes réellement appelés : Mongo local, Gmail via nodemailer, rien d’autre. `axios` et `twilio` ne sont pas requis.
