# Impact

Si cette page et une fiche divergent, corriger la fiche. Ceci n’est pas une copie des Hits.

| Si le changement est | Ouvrir | Ne pas ouvrir |
|---|---|---|
| un champ de compte ou le hash | [compte.md](../objects/compte/compte.md), [inscrire.md](../processes/inscrire.md), [ouvrir-session.md](../processes/ouvrir-session.md) | [lettre.md](../objects/document/lettre.md) |
| qui peut appeler une route | [jeton.md](../objects/garde/jeton.md), [verifier-jeton.md](../processes/verifier-jeton.md), [exiger-admin.md](../processes/exiger-admin.md) | le `pre("save")` du mot de passe |
| un document ou un statut | [document.md](../objects/document/document.md), [deposer-reclamation.md](../processes/deposer-reclamation.md), [compter-et-filtrer.md](../processes/compter-et-filtrer.md) | [compte.md](../objects/compte/compte.md), sauf si `studentId` ou `fullName` |
| la lettre de stage | [lettre.md](../objects/document/lettre.md), [ecrire-demande-stage.md](../processes/ecrire-demande-stage.md) | [ecrire-reussite.md](../processes/ecrire-reussite.md) |

Le client qui appelle cette API n’est pas dans ce dépôt. Rien ici ne nomme ses fichiers.

Limites : aucun appel HTTP rejoué ; contenu des PDF non ouvert.
