const rateLimit = require("express-rate-limit");

const WINDOW_MS = 15 * 60 * 1000;
const PRODUCTION_MAX = 10;
const TEST_MAX = 1000;
const PROBE_MAX = 3;

const sensitiveAttemptLimit = rateLimit({
  windowMs: WINDOW_MS,
  limit(req) {
    if (process.env.NODE_ENV === "test") {
      const probe = req.get("x-rate-key");
      if (typeof probe === "string" && probe.length > 0) {
        return PROBE_MAX;
      }
      return TEST_MAX;
    }
    return PRODUCTION_MAX;
  },
  standardHeaders: true,
  legacyHeaders: false,
  statusCode: 429,
  message: { message: "Trop de tentatives. Réessayez plus tard." },
  keyGenerator(req) {
    if (process.env.NODE_ENV === "test") {
      const probe = req.get("x-rate-key");
      if (typeof probe === "string" && probe.length > 0) {
        return probe;
      }
    }
    const routeKey = `${req.baseUrl || ""}${req.path || ""}`;
    return `${routeKey}:${req.ip || "unknown"}`;
  },
  validate: false,
});

module.exports = sensitiveAttemptLimit;
