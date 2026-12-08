if (require.main === module) {
  const missing = ["JWT_SECRET", "MAIL_USER", "MAIL_PASS"].filter(
    (name) => !process.env[name]
  );
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }
}

const express = require("express");
const helmet = require("helmet");
const db = require("./config/db");
const UserModel = require("./model/user.model");
const app = express();
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
const userRouter = require("./routers/user.router");
const morgan = require("morgan");
const AttestationModel = require("./model/attestation.model");
const attestationRouter = require("./routers/attestation.route");
const auth = require("./auth");
const adminRouter =require ("./routers/admin.router");
const adminAuth = require("./adminauth");

function requireStaticToken(req, res, next) {
  const header = req.headers.authorization;
  const token = header && header.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Accès refusé. Aucun token fourni." });
  }
  return auth(req, res, next);
}

// Fichiers de public/ : favicon et PDF, seulement avec un jeton.
app.use("/favicon.ico", requireStaticToken, express.static("public"));
app.use("/public", requireStaticToken, express.static("public"));

const port = 3000;
app.use(express.json({ limit: "100kb" }));

app.use(morgan(":method :status :res[content-length]"));

app.use("/user", userRouter);
app.use("/attestation", attestationRouter);
app.use("/admin", adminRouter);
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  if (
    err &&
    (err.type === "entity.too.large" || err.status === 413 || err.statusCode === 413)
  ) {
    return res.status(413).json({ message: "Requête trop volumineuse" });
  }
  return res.status(500).json({ message: "Erreur interne" });
});
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server Listening on port http://localhost:${port}`);
  });
}

module.exports = app;
