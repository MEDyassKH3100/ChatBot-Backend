const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const { assertIsolatedUri } = require("../setup/database");
const { buildUser } = require("../fixtures/users.fixture");
const {
  buildAttestation,
  buildStageAttestation,
} = require("../fixtures/attestations.fixture");
const { signTestToken } = require("../helpers/test-auth");

describe("test harness", function () {
  it("refuses the owner database and port 27017", function () {
    assert.throws(
      () => assertIsolatedUri("mongodb://localhost:27017/owner"),
      /owner database/
    );
    assert.throws(
      () => assertIsolatedUri("mongodb://127.0.0.1:27017/esprit-test"),
      /owner database/
    );
    assert.doesNotThrow(() =>
      assertIsolatedUri("mongodb://127.0.0.1:59999/esprit-test")
    );
  });

  it("is connected to the temporary database", function () {
    assert.equal(mongoose.connection.name, "esprit-test");
    assert.notEqual(mongoose.connection.port, 27017);
    assert.notEqual(mongoose.connection.name, "owner");
  });

  it("builds synthetic fixtures", function () {
    const user = buildUser();
    assert.match(user.email, /@esprit\.tn$/);
    assert.equal(typeof buildAttestation().year, "string");
    assert.equal(buildStageAttestation().type, "Attestation de Stage");
  });

  it("loads the JSON mail transport", function () {
    const controllerPath = require.resolve("../../controller/user.controller");
    const original = nodemailer.createTransport;
    const seen = [];
    nodemailer.createTransport = function (options) {
      seen.push(options);
      return original.call(this, options);
    };
    try {
      delete require.cache[controllerPath];
      require(controllerPath);
    } finally {
      nodemailer.createTransport = original;
    }
    const usesJson = seen.some((options) => options && options.jsonTransport === true);
    const usesAuth = seen.some(
      (options) => options && Object.prototype.hasOwnProperty.call(options, "auth")
    );
    assert.equal(usesJson, true);
    assert.equal(usesAuth, false);
  });

  it("signs with the test JWT secret", function () {
    const token = signTestToken({
      id: "507f1f77bcf86cd799439011",
      role: "user",
    });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    assert.equal(decoded.role, "user");
  });
});
