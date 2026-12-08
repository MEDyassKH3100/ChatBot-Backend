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
const db = require("./config/db");
const UserModel = require("./model/user.model");
const app = express();
const userRouter = require("./routers/user.router");
const morgan = require("morgan");
const AttestationModel = require("./model/attestation.model");
const attestationRouter = require("./routers/attestation.route");
const auth = require("./auth");
const adminRouter =require ("./routers/admin.router");
const adminAuth = require("./adminauth");

// Chemin absolu vers le dossier public
app.use(express.static('public'));

// Middleware pour servir le favicon
app.use('/favicon.ico', express.static('public/favicon.ico'));
app.use('/public', express.static('public'));

const port = 3000;
app.use(express.json());

app.use(morgan("dev"));

app.use("/user", userRouter);
app.use("/attestation", attestationRouter);
app.use("/admin", adminRouter);
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server Listening on port http://localhost:${port}`);
  });
}

module.exports = app;
