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
const fs = require("fs");
const path = require("path");
const helmet = require("helmet");
const db = require("./config/db");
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
const attestationRouter = require("./routers/attestation.route");
const auth = require("./auth");
const adminRouter =require ("./routers/admin.router");
const Attestation = require("./model/attestation.model");
const User = require("./model/user.model");
const publicRoot = path.join(__dirname, "public");

function sendPublicFile(res, name) {
  const file = path.resolve(publicRoot, name);
  if (file !== publicRoot && !file.startsWith(publicRoot + path.sep)) {
    return res.status(403).json({ message: "Accès refusé" });
  }
  if (!fs.existsSync(file)) {
    return res.status(404).json({ message: "Fichier non trouvé" });
  }
  return res.sendFile(file);
}

async function serveOwnedFile(req, res) {
  const name = req.params.name;
  if (
    typeof name !== "string" ||
    name !== path.basename(name) ||
    name === "." ||
    name === ".."
  ) {
    return res.status(403).json({ message: "Accès refusé" });
  }
  if (name === "favicon.ico") {
    return sendPublicFile(res, name);
  }
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rows = await Attestation.find({
    pdfPath: { $regex: `(^|/)${escaped}$` },
  }).select("studentId");
  const stored = await User.findById(req.user.id).select("role");
  const isAdmin = Boolean(stored && stored.role === "admin");
  const owns = rows.some((row) => String(row.studentId) === String(req.user.id));
  if (rows.length > 0 && (isAdmin || owns)) {
    return sendPublicFile(res, name);
  }
  return res.status(403).json({ message: "Accès refusé" });
}

app.get("/favicon.ico", auth.requireBearer, (req, res) => {
  sendPublicFile(res, "favicon.ico");
});
app.get("/public/:name", auth.requireBearer, (req, res, next) => {
  serveOwnedFile(req, res).catch(next);
});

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
