const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const { app, createAccount, bearer } = require("../../helpers/accounts");
const {
  isRefusal,
  pinsJwtAlgorithms,
  readSource,
} = require("../../helpers/security");

describe("JWT validation", function () {
  it("SEC-14 rejects a token signed with an unexpected algorithm", async function () {
    const account = await createAccount();
    const token = jwt.sign(
      { id: String(account.user.id), role: account.user.role },
      process.env.JWT_SECRET,
      { algorithm: "HS384", expiresIn: "1h" }
    );
    const response = await request(app())
      .get("/user/profile")
      .set(bearer(token));
    assert.equal(isRefusal(response.status), true);
  });

  it("SEC-14 jwt.verify names the algorithms it accepts", function () {
    assert.equal(pinsJwtAlgorithms(readSource("auth.js")), true);
  });
});
