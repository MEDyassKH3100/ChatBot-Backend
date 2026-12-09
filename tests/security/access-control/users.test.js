const assert = require("node:assert/strict");
const request = require("supertest");
const { app, createAccount, bearer } = require("../../helpers/accounts");
const { listExposes } = require("../../helpers/security");

describe("account list access", function () {
  it("SEC-03 GET /user without a token is refused", async function () {
    await createAccount();
    const response = await request(app()).get("/user");
    assert.equal(response.status, 401);
    assert.equal(listExposes(response.body, "mdp"), false);
  });

  it("SEC-03 GET /user does not return password hashes", async function () {
    const account = await createAccount();
    const response = await request(app()).get("/user").set(bearer(account.token));
    assert.equal(listExposes(response.body, "mdp"), false);
  });

  it("SEC-19 a user does not see another account", async function () {
    const owner = await createAccount();
    const other = await createAccount();
    const response = await request(app()).get("/user").set(bearer(owner.token));
    const emails = Array.isArray(response.body)
      ? response.body.map((row) => row.email)
      : [];
    assert.equal(response.status, 200);
    assert.equal(emails.includes(owner.user.email), true);
    assert.equal(emails.includes(other.user.email), false);
    assert.equal(listExposes(response.body, "mdp"), false);
  });

  it("SEC-19 a stored admin sees another account without a password hash", async function () {
    const admin = await createAccount({ role: "admin" });
    const other = await createAccount();
    const response = await request(app()).get("/user").set(bearer(admin.token));
    const emails = Array.isArray(response.body)
      ? response.body.map((row) => row.email)
      : [];
    assert.equal(response.status, 200);
    assert.equal(emails.includes(admin.user.email), true);
    assert.equal(emails.includes(other.user.email), true);
    assert.equal(listExposes(response.body, "mdp"), false);
  });
});
