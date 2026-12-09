# Suivi de correction

Phase 5.0, le 8 décembre 2026. Les lots 5.1 à 5.8 sont faits. SEC-16 et API-01 sont corrigés. Le plan est [remediation-plan.md](remediation-plan.md). Le diagnostic est [security-test-triage.md](security-test-triage.md).

- [x] 5.1 — SEC-01, SEC-02, SEC-14. La révocation du mot de passe mail chez le fournisseur reste une action humaine, hors dépôt.
- [x] 5.2 — SEC-03, SEC-05, SEC-08, SEC-10
- [x] 5.3 — SEC-04, SEC-06, assignation SEC-07
- [x] 5.4 — propriété SEC-07, SEC-09, SEC-11
- [x] 5.4b — API-01. `generatePDF` utilise PDFKit, imprime `year` tel quel, et construit l’URL avec l’hôte de la requête. Le test API-01 est vert.
- [x] 5.5 — SEC-13, ARCH-03, Helmet. Aucune origine CORS n’est décidée : pas de liste d’origines.
- [x] 5.6 — DEP-01. morgan 1.12.1, jsonwebtoken 9.0.3 (jws 4.0.1), express 4.22.3, mongoose 8.24.12, nodemailer 10.6.4, proxy-addr 2.0.8. Node reste 22.17.0. Pas de `npm audit fix`.
- [x] 5.7 — SEC-12, ARCH-02. Mail dans `mailer.js`. Les PDF restent dans le contrôleur : API-01 n’est pas vert. Pas de NestJS. `mdp` n’est pas renommé.
- [x] 5.8 — validation finale. `npm test` 70 verts. Sécurité : 30 verts, API-01 rouge. Couverture et audit consignés dans [coverage-report.md](../testing/coverage-report.md).
- [x] SEC-16 — `resetPassword` n’accepte un `otp` dans `findOne` que s’il est un entier de 100000 à 999999. Objet, chaîne et opérateur reçoivent 400 `OTP invalide ou expiré`. Le test SEC-16 est vert. `login` et `forgotPassword` ne sont pas modifiés.

- [x] SEC-17 — `login` et `forgotPassword` n’acceptent un email dans `findOne` que s’il a la forme `prenom.nom@esprit.tn`.
- [x] SEC-18 — `/public/:name` exige un jeton, puis le propriétaire ou un admin stocké, sauf `favicon.ico`.
- [x] SEC-19 — `GET /user` ne liste que le compte du jeton, sauf rôle `admin` relu en base.
- [x] `adminauth` transmet une erreur Mongo à `next`. Les quatre routes sensibles ont un seau de débit distinct en production.
- [ ] SEC-01 humain — révoquer l’ancien mot de passe mail chez le fournisseur. Le code ne contient plus le littéral. Aucun SMTP réel n’a été ouvert depuis ce dépôt.
- [x] CORS — exception : aucune origine de client n’est décidée. SEC-15 exige l’absence de `Access-Control-Allow-Origin`.

La phase 5 est corrigée dans le code, sauf la révocation mail chez le fournisseur. `npm test` compte 71 verts. La suite sécurité compte 43 verts. Node.js reste 22.17.0. API-01, SEC-16, SEC-17, SEC-18 et SEC-19 ne sont pas encore commités ensemble.
