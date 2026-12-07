# Architecture cible — brouillon, non implémenté

Les preuves restent dans [technical-debt.md](../audit/technical-debt.md). Une ligne ci-dessous est un identifiant, pas le texte du finding. Ce fichier ne décrit pas le comportement actuel : celui-ci est dans [current.md](current.md).

## Limites actuelles

- `SEC-01` — secrets mail dans le contrôleur
- `SEC-02` — secret JWT dans le source
- `SEC-03` — `GET /user` sans garde
- `SEC-04` — `find(req.query)`
- `SEC-06` — assignation de masse sur le profil
- `SEC-07` — attestations sans contrôle de propriétaire
- `API-01` — `getFullYear` et `port`
- `DEP-01` — dépendances en retard d’avis
- `ARCH-01` — pas de couche service

## Améliorations proposées

Ordre de lecture, pas un commit : sortir les secrets du code (`SEC-01`, `SEC-02`), recharger le rôle (`SEC-09`), liste blanche de filtres (`SEC-04`), réponse sans `mdp` (`SEC-05`, `SEC-06`), propriété des attestations (`SEC-07`), et seulement ensuite un découpage du mail et des PDF (`ARCH-01`).

## Autre solution

Garder le MVC actuel. Ne sortir que les secrets et les gardes. Pas de dossier `services/`.

Avantage : petit diff. Inconvénient : les contrôleurs restent longs.

## Gemini

`GAP-01` dit que Gemini n’est pas un correctif. L’ajouter est une décision ouverte, pas un travail inclus dans ce brouillon. Voir [absent.md](absent.md).

## Risques de migration

Le client n’est pas dans ce dépôt. Changer `GET /user`, le corps de `login`, ou le nom `mdp` peut le casser.

Monter Mongoose (`DEP-01`) sans tests peut changer `find`.

Retirer `node_modules` de Git (`SEC-12`) casse un clone tant que `npm ci` n’est pas documenté. Ce brouillon n’édite pas `README.md`.

`API-01` : un correctif de `year` change la réponse d’erreur actuelle. À décider avec un essai, hors de ce document.

## Décisions humaines

- [ ] Révoquer le mot de passe mail chez le fournisseur
- [ ] Le login refuse-t-il un compte `isVerified` faux, y compris un admin créé par `addAdmin` (`SEC-08`)
- [ ] La demande de stage doit-elle rester `Validé` dès la génération
- [ ] Une future API Gemini est-elle voulue

Statut : brouillon. Aucun fichier source n’est modifié par ce document.
