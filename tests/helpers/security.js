const fs = require("fs");
const path = require("path");

function isRefusal(status) {
  return status === 400 || status === 401 || status === 403;
}

function hasOwn(body, key) {
  return (
    !!body &&
    typeof body === "object" &&
    Object.prototype.hasOwnProperty.call(body, key)
  );
}

function listExposes(body, key) {
  const rows = Array.isArray(body) ? body : [];
  return rows.some((row) => hasOwn(row, key));
}

function sensitiveLoginKeys(body) {
  const user = body && body.user;
  return ["mdp", "otp", "jwtToken"].filter((key) => hasOwn(user, key));
}

function literalMailPassword(source) {
  return /pass:\s*["'][^"']+["']/.test(source);
}

function literalJwtFallback(source) {
  const start = source.indexOf("function readJwtSecret");
  if (start < 0) {
    return /jwt\.(sign|verify)\([\s\S]{0,80}["'][^"']+["']/.test(source);
  }
  return /return\s+["']/.test(source.slice(start, start + 500));
}

function pinsJwtAlgorithms(source) {
  return /jwt\.verify\([\s\S]{0,180}algorithms\s*:/.test(source);
}

function otpUsesMathRandom(source) {
  const regions = [];
  const generated = source.indexOf("function generateOTP");
  if (generated >= 0) {
    regions.push(source.slice(generated, generated + 250));
  }
  const issued = source.indexOf("exports.forgotPassword");
  if (issued >= 0) {
    regions.push(source.slice(issued, issued + 900));
  }
  return regions.some((region) => /Math\.random\(/.test(region));
}

function readSource(relativePath) {
  return fs.readFileSync(path.join(__dirname, "../..", relativePath), "utf8");
}

function publicDir() {
  return path.join(__dirname, "../../public");
}

function snapshotGeneratedPdfs() {
  return new Set(
    fs.readdirSync(publicDir()).filter((name) => name.startsWith("attestation_"))
  );
}

function removeNewPdfs(before) {
  const dir = publicDir();
  for (const name of fs.readdirSync(dir)) {
    if (name.startsWith("attestation_") && !before.has(name)) {
      fs.unlinkSync(path.join(dir, name));
    }
  }
}

module.exports = {
  isRefusal,
  listExposes,
  sensitiveLoginKeys,
  literalMailPassword,
  literalJwtFallback,
  pinsJwtAlgorithms,
  otpUsesMathRandom,
  readSource,
  snapshotGeneratedPdfs,
  removeNewPdfs,
};
