const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");
const request = require("supertest");
const User = require("../../../model/user.model");
const { app, createAccount, bearer } = require("../../helpers/accounts");

describe("profile assignment", function () {
  it("SEC-06 profile update ignores a role sent in the body", async function () {
    const account = await createAccount();
    await request(app())
      .put("/user/profile")
      .set(bearer(account.token))
      .send({ role: "admin" });
    const stored = await User.findById(account.user.id);
    assert.equal(stored.role, "user");
  });

  it("SEC-06 an accepted profile password is stored as a hash", async function () {
    const account = await createAccount();
    const nextPassword = "Next-only-2!";
    await request(app())
      .put("/user/profile")
      .set(bearer(account.token))
      .send({ mdp: nextPassword });
    const stored = await User.findById(account.user.id);
    const hashed =
      typeof stored.mdp === "string" && stored.mdp.startsWith("$2");
    let matches = false;
    try {
      matches = await bcrypt.compare(nextPassword, stored.mdp);
    } catch (error) {
      matches = false;
    }
    assert.equal(hashed && matches, true);
  });
});
