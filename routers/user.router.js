const router = require("express").Router();
const UserController = require("../controller/user.controller");
const auth = require("../auth");
const sensitiveAttemptLimit = require("../ratelimit");

function requireAccountList(req, res, next) {
  const header = req.headers.authorization;
  const token = header && header.split(" ")[1];
  if (!token) {
    return res
      .status(401)
      .json({ message: "Accès refusé. Aucun token fourni." });
  }
  return auth(req, res, next);
}

router
  .route("/")
  .post(sensitiveAttemptLimit, UserController.register) // Sign UP
  .get(requireAccountList, UserController.getAll); // afficher les users

// Route pour ajouter un administrateur (seulement accessible aux admins)
router.post("/admin", auth, UserController.addAdmin);

// Route pour bannir un utilisateur
router.put("/ban/:userId", auth, UserController.banUser);

//Sing In
router.route("/login").post(sensitiveAttemptLimit, UserController.login);

// Récupérer les informations de l'utilisateur connecté
router.get("/profile", auth, UserController.getProfile);

//update profile
router.put("/profile", auth, UserController.updateProfile);

// Route pour demander un OTP pour la réinitialisation du mot de passe
router.post("/forgotpassword", sensitiveAttemptLimit, UserController.forgotPassword);

// Route pour vérifier l'OTP et réinitialiser le mot de passe
router.post("/resetpassword", sensitiveAttemptLimit, UserController.resetPassword);

// Route pour la vérification de l'e-mail
router.get("/verifyemail/:token", UserController.verifyEmail);

module.exports = router;
