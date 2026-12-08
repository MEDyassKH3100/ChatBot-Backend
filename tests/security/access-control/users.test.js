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
});
