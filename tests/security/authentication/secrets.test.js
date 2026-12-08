const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const { app, bearer } = require("../../helpers/accounts");
const {
  isRefusal,
  literalMailPassword,
  literalJwtFallback,
  readSource,
} = require("../../helpers/security");

describe("secret exposure", function () {
  it("SEC-01 the mail controller no longer contains a literal password", function () {
    const source = [
      readSource("controller/user.controller.js"),
      readSource("mailer.js"),
    ].join("\n");
    assert.equal(literalMailPassword(source), false);
  });

  it("SEC-02 rejects a token signed with a secret other than the test secret", async function () {
    const token = jwt.sign(
      { id: "507f1f77bcf86cd799439011", role: "user" },
      "not-the-test-secret",
      { expiresIn: "1h" }
    );
    const response = await request(app())
      .get("/user/profile")
      .set(bearer(token));
    assert.equal(isRefusal(response.status), true);
  });

  it("SEC-02 the JWT helpers no longer fall back to a hardcoded secret", function () {
    const auth = readSource("auth.js");
    const controller = readSource("controller/user.controller.js");
    assert.equal(
      literalJwtFallback(auth) || literalJwtFallback(controller),
      false
    );
  });
});
