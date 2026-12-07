# Schéma

Types fermés : `object`, `process`.

Champs d’une fiche objet : `type`, `cluster`, `universe` (`live`, `leftover`, `ghost`), `status` (`stub` ou `verified`), `entity`.

Champs d’une fiche processus : `type`, `status`, `consumes`, `produces`. `consumes` et `produces` sont une liste YAML sur la même ligne, pour que `_tools/links.py` voie les `.md`.

`verified` exige la date de la lecture, le commit de source `4c271d9`, et une citation `chemin:ligne`. Une affirmation d’appel HTTP ne peut pas porter `verified`.
