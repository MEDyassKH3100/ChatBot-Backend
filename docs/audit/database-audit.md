# Base de données

Connexion lue dans `config/db.js` : `mongoose.connect("mongodb://localhost:27017/owner")` sans options. L’appel part à l’import du module. L’échec est journalisé et n’empêche pas `app.listen` (`index.js:28`). Vérifié le 5 décembre 2026 : sans processus `mongod`, le serveur HTTP affichait `Server Listening` puis `MongooseServerSelectionError: connect ECONNREFUSED`. Ce n’est pas un test de charge.

Aucun `process.env` ne permet une base de test. Lancer l’API avec Mongo démarré écrit dans `owner`.

## User

Fichier : `model/user.model.js`.

| Champ | Contrainte lue |
|---|---|
| `nom` | requis, max 20, `/^[A-Za-z]+$/` |
| `prenom` | requis, max 20, lettres et espaces |
| `cin` | `Number`, unique, requis seulement si `role === "user"`, regex `/^\d{8}$/` |
| `identifiant` | string unique, 10 caractères alphanumériques, requis seulement si `role === "user"` |
| `email` | unique, requis, `/^[A-Za-z]+\.[A-Za-z]+@esprit\.tn$/` |
| `mdp` | requis, **unique**, regex de complexité avant hash |
| `role` | enum `user` ou `admin`, défaut `user` |
| `jwtToken` | string libre |
| `isBanned` | booléen, défaut false |
| `otp`, `otpExpire` | nombre et date |
| `resetPasswordToken`, `resetPasswordExpire` | déclarés, jamais écrits dans les contrôleurs |
| `isVerified` | défaut false |
| `verificationToken`, `verificationExpire` | posés à l’inscription, effacés à la vérification |

`pre("save")` (lignes 94-105) hash `mdp` avec bcrypt, coût 10, seulement si le champ est modifié.

Deux enregistrements de modèle, lignes 109-111 :

```js
const UserModel = db.model("user", userSchema);
module.exports = UserModel;
module.exports = mongoose.model("User", userSchema);
```

La seconde affectation est celle que les `require` reçoivent. La première a quand même enregistré le nom `user` sur la connexion. `attestation.model.js` référence `ref: "User"`. Hypothèse, non vérifiée sur une base vivante : Mongoose pluralise les deux noms vers la collection `users`. Ce qui est vérifié, c’est le double `model()`.

`cin` en `Number` fait perdre les zéros de tête si la valeur est coercée. Le validateur appelle `.test(v)` sur la valeur stockée. Non rejoué.

`mdp` unique indexe le hash. Deux mots de passe identiques en clair produisent deux hash à cause du sel, donc l’unicité ne porte pas le sens métier. Elle ajoute un index. Vérifié sur le schéma. L’effet en base n’a pas été inspecté.

L’email impose exactement un prénom et un nom sans trait d’union. Une adresse avec un tiret ne passe pas la regex. Vérifié sur le motif, pas par un insert.

## Attestation

Fichier : `model/attestation.model.js`.

| Champ | Contrainte lue |
|---|---|
| `studentId` | ObjectId requis, `ref: "User"` |
| `type` | string requis, sans enum |
| `dateIssued` | Date, défaut maintenant |
| `fullName` | string requis, réécrit dans `pre("save")` |
| `course`, `year` | strings requis |
| `issuedBy` | défaut `Université Esprit` |
| `status` | enum `Validé`, `En attente`, `Refusé`, défaut `En attente` |
| `additionalDetails` | string, défaut vide |
| `pdfPath` | string, chemin écrit par le générateur de stage |

Relation : un utilisateur, plusieurs attestations, uniquement par `studentId`. Pas de tableau côté User. Pas de `populate` sauf dans `generatePDF`.

Le hook `pre("save")` fait `User.findById(this.studentId)` puis remplace `fullName`. Il appelle `next()` après le `await`, sans `return`, et ne passe pas l’erreur à `next` si `findById` rejette. Vérifié par lecture. Comportement Mongoose en cas de rejet : non rejoué.

`type` est une string libre. Les compteurs admin cherchent exactement `Reclamation` et `Attestation de Stage`. La création par défaut est `Reclamation`. Une autre casse ou un accent ne sera pas compté. Vérifié par comparaison des chaînes.

## Index

Aucun `index()` ni `createIndex` dans le code applicatif. Les index viennent des `unique: true` sur `cin`, `identifiant`, `email`, `mdp`. Pas d’index sur `studentId`, `type`, `status`, `role`, `isBanned`. Les compteurs filtrent `role` et `type`. Sans mesure sur un jeu réel, l’impact performance est une hypothèse : sur un annuaire d’école la collection reste petite. Le risque grandit si `find(req.query)` reste ouvert.

## Requêtes

| Lieu | Requête | Remarque |
|---|---|---|
| `getAll` | `find()` | toute la collection, sans projection |
| `login` | `findOne({ email })` | puis `save` pour stocker le JWT |
| `filterUsers` | `find(req.query)` | le client choisit le filtre |
| `filterAttestations` | `find(req.query)` | idem |
| `getUserActivities` | `find({}, { name: 1, activityLogs: 1 })` | ces champs ne sont pas dans le schéma |
| compteurs | `countDocuments` | égalité stricte sur `role` ou `type` |
| `getUserPDFs` | `find({ studentId })` | seule requête d’attestation bornée à l’utilisateur |
| hook attestation | `findById(studentId)` | une lecture de plus à chaque save |

`findByIdAndUpdate` du profil et de l’attestation ne passe pas par `pre("save")`. Pour le profil, un `mdp` envoyé dans le corps n’est donc pas hashé par le hook. C’est le comportement de cette méthode Mongoose, lu dans l’appel `{ new: true, runValidators: true }`. Non rejoué en base.

## Cohérence

`login` ne lit pas `isBanned` ni `isVerified`. Un compte banni ou non vérifié reçoit un JWT si le mot de passe correspond (`user.controller.js:333-357`).

`generateStageRequestPDF` force `status: "Validé"` à la création. Le parcours réclamation laisse `En attente`. Deux règles dans le même modèle, sans transition contrôlée.

`getAll`, `filterUsers` et la réponse de `login` peuvent renvoyer `mdp`, `otp` et `jwtToken`. Détail dans [security-audit.md](security-audit.md).

Les PDF déjà dans `public/` (`attestation_de_stage1728136035167.pdf`, `attestation_de_stage1731260653170.pdf`) sont versionnés. Leur contenu n’a pas été lu. Hypothèse : ils contiennent des données étudiantes. Le fait vérifié est qu’ils sont dans Git et servis en statique.
