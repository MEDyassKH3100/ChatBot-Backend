# ChatBot Backend – Plateforme de Service Client 

[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)  
[![Express](https://img.shields.io/badge/Express-4.x-blue.svg)](https://expressjs.com/)  
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0+-brightgreen.svg)](https://www.mongodb.com/)  
[![Gemini API](https://img.shields.io/badge/Gemini%20API-Google-orange.svg)](https://ai.google.dev/)

## 📖 Description

Ce projet est le **backend** d'une plateforme de chatbot intelligente pour le service client, développé lors de mon stage **Full-Stack Mobile Developer** à l'**ESPRIT** (juillet-septembre 2024, Ariana, Tunisie).

L'architecture suit le pattern **MVC** avec **Node.js** et **Express.js**, garantissant une structure maintenable et scalable. Il intègre l'**API Gemini** (Google) pour des réponses IA avancées et contextuelles, et utilise **MongoDB** pour la persistance des données (conversations, utilisateurs).

Ce backend est complémentaire à l'application mobile Flutter (repo sœur : [ChatBot Frontend Flutter](https://github.com/MEDyassKH3100/ChatBot_Front)).

### Fonctionnalités clés
- **API REST complète** : Endpoints pour la gestion des messages, sessions chat et appels IA.
- **Intégration IA** : Utilisation de l'API Gemini pour des réponses intelligentes et naturelles.
- **Persistance des données** : MongoDB pour un stockage flexible des historiques et profils utilisateurs.
- **Sécurité** : Validation des inputs, gestion d'erreurs et authentification JWT.
- **Scalabilité** : Architecture MVC pour une évolution facile et une maintenance optimale.

## 🛠️ Technologies utilisées

- **Backend** : Node.js, Express.js (pattern MVC)
- **Base de données** : MongoDB (NoSQL)
- **Intelligence artificielle** : Google Gemini API
- **Outils** : ESLint (qualité du code), Postman (tests API)

## 📁 Structure du projet

```
ChatBot-Backend/
├── src/
│   ├── controllers/     # Logique métier 
│   ├── routes/          # Définition des endpoints API
│   ├── models/          # Schémas MongoDB (User, Message, Conversation)
│   ├── services/        # Intégration des services 
│   ├── middleware/      # Authentification, validation, gestion d'erreurs
│   └── app.js           # Configuration Express et middlewares globaux
├── .env                 # Variables d'environnement 
├── server.js            # Point d'entrée de l'application
├── package.json
├── package-lock.json
└── README.md
```

## 🚀 Installation & Utilisation

### Prérequis
- Node.js 20 ou supérieur
- MongoDB (local ou MongoDB Atlas)
- Clé API Gemini (obtenue sur [ai.google.dev](https://ai.google.dev/))

### Étapes d'installation

1. Cloner le repository :
   ```bash
   git clone https://github.com/MEDyassKH3100/ChatBot-Backend.git
   cd ChatBot-Backend
   ```

2. Installer les dépendances :
   ```bash
   npm install
   ```

3. Lancer le serveur :
   ```bash
   npm start
   # Ou pour le mode développement avec nodemon :
   npm run dev
   ```

   
## 📊 Démonstration

- **API locale** : `http://localhost:3000`
- **Intégration** : Connecté à l'application mobile Flutter pour un chat en temps réel.

## 🤝 Contribution

Les issues et pull requests sont les bienvenus ! N'hésitez pas à contribuer à l'amélioration du projet.

## 📞 Contact

**Mohamed Yassine Khlaf**  
[LinkedIn](https://www.linkedin.com/in/mohamed-yassine-khlaf-526ba725b/) | [GitHub](https://github.com/MEDyassKH3100)  
mohamedyassine.khlaf@esprit.tn

---

*Projet réalisé en stage Full-Stack Mobile à ESPRIT – Backend Node.js/Express avec intégration IA Gemini pour un chatbot service client performant.*
