const Attestation = require("../model/attestation.model");
const User = require("../model/user.model");
const mongoose = require("mongoose");

// Fonction pour obtenir le nombre total d'utilisateurs
exports.getTotalClient = async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        res.json({ totalClients: userCount });
    } catch (error) {
        res.status(400).send({ message: "Erreur lors de la récupération du nombre d'utilisateurs", error });
    }
};

// Fonction pour obtenir le nombre total d'administrateurs
exports.getTotalAdmins = async (req, res) => {
    try {
        const adminCount = await User.countDocuments({ role: 'admin' });
        res.json({ totalAdmins: adminCount });
    } catch (error) {
        res.status(400).send({ message: "Erreur lors de la récupération du nombre d'administrateurs", error });
    }
};
// Fonction pour obtenir le nombre total d'administrateurs
exports.getTotalUsers = async (req, res) => {
    try {
        const userCount = await User.countDocuments({ role: 'user' });
        res.json({ totalUsers: userCount });
    } catch (error) {
        res.status(400).send({ message: "Erreur lors de la récupération du nombre d'administrateurs", error });
    }
};
// Fonction pour obtenir le nombre total d'attestations
exports.getTotalAttestations = async (req, res) => {
    try {
        const attestationCount = await Attestation.countDocuments();
        res.json({ totalAttestations: attestationCount });
    } catch (error) {
        res.status(400).send({ message: "Erreur lors de la récupération du nombre d'attestations", error });
    }
};

// Fonction pour obtenir le nombre total de réclamations
exports.getTotalReclamations = async (req, res) => {
    try {
        const reclamationCount = await Attestation.countDocuments({ type: 'Reclamation' });
        res.json({ totalReclamations: reclamationCount });
    } catch (error) {
        res.status(400).send({ message: "Erreur lors de la récupération du nombre de réclamations", error });
    }
};

// Fonction pour obtenir le nombre total de réclamations
exports.getTotalAttestationStage = async (req, res) => {
    try {
        const stageCount = await Attestation.countDocuments({ type: 'Attestation de Stage' });
        res.json({ totalAttestationsStage: stageCount });
    } catch (error) {
        res.status(400).send({ message: "Erreur lors de la récupération du nombre des Attestations du Stage", error });
    }
};

// Fonction pour afficher les activités des utilisateurs (simplifiée)
exports.getUserActivities = async (req, res) => {
    try {
        const activities = await User.find({}, {name: 1, activityLogs: 1})
        res.json(activities);
    } catch (error) {
        res.status(400).send({ message: "Erreur lors de la récupération des activités des utilisateurs", error });
    }
};

function scalarFilter(query, allowedKeys) {
    const filters = {};
    for (const [key, value] of Object.entries(query || {})) {
        if (key.includes("$") || typeof value !== "string") {
            return null;
        }
        if (allowedKeys.includes(key)) {
            filters[key] = value;
        }
    }
    return filters;
}

function publicAccount(user) {
    return {
        _id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        cin: user.cin,
        identifiant: user.identifiant,
        email: user.email,
        role: user.role,
        isBanned: user.isBanned,
        isVerified: user.isVerified,
    };
}

// Fonctions pour la gestion de filtrage et de recherche (simplifiée)
exports.filterUsers = async (req, res) => {
    try {
        const filters = scalarFilter(req.query, ["role"]);
        if (!filters) {
            return res.status(400).send({ message: "Filtre non autorisé" });
        }
        const users = await User.find(filters);
        res.json(users.map(publicAccount));
    } catch (error) {
        res.status(400).send({ message: "Erreur lors du filtrage des utilisateurs", error });
    }
};
exports.filterAttestations = async (req, res) => {
    try {
        const filters = scalarFilter(req.query, ["type"]);
        if (!filters) {
            return res.status(400).send({ message: "Filtre non autorisé" });
        }
        const attestations = await Attestation.find(filters);
        res.json(attestations);
    } catch (error) {
        res.status(400).send({ message: "Erreur lors du filtrage des utilisateurs", error });
    }
};


