const User = require("./model/user.model");

module.exports = (req, res, next) => {
    if (!req.user) {
        throw new TypeError("req.user is missing");
    }
    return readStoredRole(req, res, next);
};

async function readStoredRole(req, res, next) {
    try {
        const stored = await User.findById(req.user.id).select("role");
        if (!stored || stored.role !== "admin") {
            return res.status(400).json({ message: "Accès refusé. Requiert le rôle d'administrateur." });
        }
        next();
    } catch (error) {
        next(error);
    }
}
