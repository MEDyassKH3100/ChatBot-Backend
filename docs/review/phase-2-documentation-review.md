# Revue de la documentation — phase 2

Revue du 2026-12-07, après écriture de l’architecture, de la carte et de la cible. Lecture du source au commit `4c271d9`. Aucun appel HTTP rejoué. Aucun PDF ouvert. Aucun fichier JavaScript modifié.

## Scores

- Complétude : 9/10. Les cinq livrables sont présents. Les tableaux méthode par méthode et champ par champ restent dans `docs/audit/`, et les pages d’architecture ne font que les pointer. Ce choix évite un second exemplaire des rapports.
- Cohérence : 9/10. Quinze citations rouvertes correspondent à la ligne citée. La cellule Compte de `map/AGENTS.md` dit maintenant que la ligne 109 est le premier `model("user")` et que la ligne 111 exporte `"User"`.
- Preuve : statique. `python3 -I _tools/links.py` : 49 fichiers, 187 liens, 0 cassé, code de sortie 0. Aucun secret du transport mail ni le second argument de `jwt.verify` n’apparaît dans `docs/architecture/`, `map/` (hors modèles vides), `CONTEXT.md`, ni `docs/audit/`.

## Checklist

- Architecture actuelle : `docs/architecture/current.md`, avec les index `api.md`, `data.md`, `auth.md`, `errors.md`, `dependencies.md`.
- Architecture cible : `docs/architecture/target.md`, titre « brouillon, non implémenté », séparé de `current.md`.
- Routes : `docs/architecture/api.md`. Statut : lu dans les routeurs, HTTP non rejoué. Le détail par méthode reste dans `docs/audit/api-audit.md`.
- Modèles : `docs/architecture/data.md` et les fiches Compte, Document.
- JWT : `docs/architecture/auth.md` et `map/objects/garde/jeton.md`.
- Conversations et messages : `docs/architecture/absent.md`. Aucun modèle, aucune route. Réclamation est une `Attestation`.
- Gemini : la même page. Aucun `require` applicatif. Ce n’est pas un correctif (`GAP-01`).
- Carte ICM : `map/AGENTS.md`, quatre fiches, douze processus, citations `chemin:ligne`.
- Impacts : `map/effects/CONTEXT.md`, avec une colonne « Ne pas ouvrir ».
- Liens : commande ci-dessus, 0 cassé.
- Limites HTTP et PDF : répétées dans `current.md`, `map/CONTEXT.md`, `map/effects/CONTEXT.md`, et sur les fiches PDF.
- Code source : `git diff --name-only` sur les `*.js` hors `node_modules` ne liste aucun fichier.

## Corrections déjà faites dans cette phase

- `map/AGENTS.md` : l’ordre des deux `model()` était inversé.
- `CONTEXT.md` : la jointure cite `attestation.model.js:12`, et la lecture est datée du commit `4c271d9`.
- `docs/audit/technical-debt.md`, finding API-01 : l’impact ne présente plus un 400 comme s’il avait été observé. Le `catch` enverrait 400 si la ligne 140 lève. Non exécuté.

## Ce qui reste une décision humaine

Les cases de `docs/architecture/target.md` : révocation du mot de passe mail, login si `isVerified` est faux, statut `Validé` dès la demande de stage, et une éventuelle API Gemini. Aucune n’est implémentée.

## Verdict

La phase 2 documente le backend tel qu’il est, la carte pour s’y déplacer, et une cible qui n’est pas le code. Elle ne modernise pas le serveur.
