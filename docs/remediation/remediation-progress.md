# Suivi de correction

Phase 5.0, le 8 décembre 2026. Les lots 5.1 à 5.6 sont faits. Le plan est [remediation-plan.md](remediation-plan.md). Le diagnostic est [security-test-triage.md](security-test-triage.md).

- [x] 5.1 — SEC-01, SEC-02, SEC-14. La révocation du mot de passe mail chez le fournisseur reste une action humaine, hors dépôt.
- [x] 5.2 — SEC-03, SEC-05, SEC-08, SEC-10
- [x] 5.3 — SEC-04, SEC-06, assignation SEC-07
- [x] 5.4 — propriété SEC-07, SEC-09, SEC-11
- [ ] 5.4b — API-01
- [x] 5.5 — SEC-13, ARCH-03, Helmet. Aucune origine CORS n’est décidée : pas de liste d’origines.
- [x] 5.6 — DEP-01. morgan 1.12.1, jsonwebtoken 9.0.3 (jws 4.0.1), express 4.22.3, mongoose 8.24.12, nodemailer 10.6.4, proxy-addr 2.0.8. Node reste 22.17.0. Pas de `npm audit fix`.
- [ ] 5.7 — SEC-12, ARCH-01, ARCH-02
- [ ] 5.8 — validation finale

La phase 5.6 est faite dans le code. La phase 5.4b n’est pas commencée. API-01 reste rouge. Node.js reste 22.17.0.
