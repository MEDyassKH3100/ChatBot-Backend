const assert = require("node:assert/strict");
const request = require("supertest");
const User = require("../../../model/user.model");
const { app, createAccount } = require("../../helpers/accounts");

describe("account email queries", function () {
  const rejected = [{ $gt: "" }, ["ada.liste@esprit.tn"], "pas-un-email", "ada@gmail.com"];

  for (const email of rejected) {
    const label = JSON.stringify(email);
    it(`SEC-17 login rejects ${label} before a query`, async function () {
      const account = await createAccount();
      const response = await request(app()).post("/user/login").send({
        email,
        mdp: account.password,
      });
      assert.equal(response.status, 400);
      assert.equal(response.body.token, undefined);
    });

    it(`SEC-17 forgotpassword rejects ${label} without writing an OTP`, async function () {
      const account = await createAccount();
      const response = await request(app()).post("/user/forgotpassword").send({ email });
      const stored = await User.findById(account.user.id);
      assert.equal(response.status, 400);
      assert.equal(stored.otp == null, true);
    });
  }
});
