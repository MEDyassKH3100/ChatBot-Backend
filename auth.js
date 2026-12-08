// auth.js
const jwt = require('jsonwebtoken');

function readJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is required");
    }
    return secret;
}

module.exports = (req, res, next) => {
    // Extraction du token de l'en-tête Authorization
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer Token

    if (!token) {
        return res.status(400).json({ message: "Accès refusé. Aucun token fourni." });
    }

    try {
        const decoded = jwt.verify(token, readJwtSecret(), { algorithms: ["HS256"] });
        req.user = decoded;
        next();
    } catch (ex) {
        res.status(400).json({ message: 'Token invalide.' });
    }
};

function requireBearer(req, res, next) {
    const header = req.headers.authorization;
    const token = header && header.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: "Accès refusé. Aucun token fourni." });
    }
    return module.exports(req, res, next);
}

module.exports.requireBearer = requireBearer;
