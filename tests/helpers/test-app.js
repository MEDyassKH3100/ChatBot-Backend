const http = require("http");

function loadApp() {
  let listened = false;
  const original = http.Server.prototype.listen;
  http.Server.prototype.listen = function patchedListen() {
    listened = true;
    throw new Error("Importing the Express app started an HTTP server");
  };
  try {
    const app = require("../../index");
    if (listened) {
      throw new Error("Importing the Express app started an HTTP server");
    }
    return app;
  } finally {
    http.Server.prototype.listen = original;
  }
}

module.exports = { loadApp };
