# README.md - install and run the server

API Express pour les comptes ESPRIT et les documents d'attestation (réclamation, demande de stage). Le serveur est à la racine de ce dépôt (`index.js`, `package.json`).

Agents : lire [AGENTS.md](AGENTS.md), puis [CONTEXT.md](CONTEXT.md) pour le détail de ce que le code fait.

## Installation

Prérequis : Node.js 22, et MongoDB qui écoute sur `mongodb://localhost:27017/owner` ([`config/db.js`](config/db.js)).

```bash
npm ci
npm run dev
```

`npm ci` installe exactement `package-lock.json`. `node_modules/` n’est pas dans Git : chaque machine construit le sien, y compris le binaire bcrypt. Copier `.env.example` vers `.env` et y mettre `JWT_SECRET`, `MAIL_USER` et `MAIL_PASS` avant de lancer le serveur hors test. `npm run dev` charge ce fichier avec `node --env-file=.env`. Le serveur écoute sur `http://localhost:3000`.

## Contact

**Mohamed Yassine Khlaf**  
[LinkedIn](https://www.linkedin.com/in/mohamed-yassine-khlaf-526ba725b/) | [GitHub](https://github.com/MEDyassKH3100)  
mohamedyassine.khlaf@esprit.tn
