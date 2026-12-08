const assert = require("node:assert/strict");
const request = require("supertest");
const User = require("../../model/user.model");
const { buildUser } = require("../fixtures/users.fixture");
const { app, bearer, createAccount } = require("../helpers/accounts");

describe("user API", function () {
  it("returns the profile of the token account without the password hash", async function () {
    const { user, token } = await createAccount();
    const response = await request(app()).get("/user/profile").set(bearer(token));
    assert.equal(response.status, 200);
    assert.equal(response.body.user.email, user.email);
    assert.equal(response.body.user.mdp, undefined);
  });

  it("answers 400 when the profile token does not match an account", async function () {
    const { signTestToken } = require("../helpers/test-auth");
    const token = signTestToken({
      id: "507f1f77bcf86cd799439011",
      role: "user",
    });
    const response = await request(app()).get("/user/profile").set(bearer(token));
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Utilisateur non trouvé");
  });

  it("updates the prenom of the token account", async function () {
    const { user, token } = await createAccount();
    const response = await request(app())
      .put("/user/profile")
      .set(bearer(token))
      .send({ prenom: "Lea" });
    assert.equal(response.status, 200);
    assert.equal(response.body.message, "Profile successfully updated");
    const stored = await User.findById(user.id);
    assert.equal(stored.prenom, "Lea");
  });

  it("lists stored accounts on GET /user", async function () {
    const { user, token } = await createAccount();
    const response = await request(app()).get("/user").set(bearer(token));
    assert.equal(response.status, 200);
    assert.equal(Array.isArray(response.body), true);
    assert.ok(response.body.some((row) => row.email === user.email));
  });

  it("refuses addAdmin when the token role is user", async function () {
    const { token } = await createAccount();
    const response = await request(app())
      .post("/user/admin")
      .set(bearer(token))
      .send(buildUser({ email: "ada.adminx@esprit.tn", role: "admin" }));
    assert.equal(response.status, 400);
    assert.match(response.body.message, /administrateurs/);
  });

  it("creates an admin when the token role is admin", async function () {
    const { token } = await createAccount({ role: "admin" });
    const response = await request(app())
      .post("/user/admin")
      .set(bearer(token))
      .send({
        nom: "Admin",
        prenom: "Nora",
        email: "nora.admin@esprit.tn",
        mdp: "Test-only-1!",
      });
    assert.equal(response.status, 200);
    assert.match(response.body.message, /Administrateur ajouté/);
    const stored = await User.findOne({ email: "nora.admin@esprit.tn" });
    assert.equal(stored.role, "admin");
  });

  it("refuses ban when the token role is user", async function () {
    const actor = await createAccount();
    const target = await createAccount();
    const response = await request(app())
      .put(`/user/ban/${target.user.id}`)
      .set(bearer(actor.token));
    assert.equal(response.status, 400);
    assert.match(response.body.message, /administrateurs/);
  });

  it("bans an account when the token role is admin", async function () {
    const actor = await createAccount({ role: "admin" });
    const target = await createAccount();
    const response = await request(app())
      .put(`/user/ban/${target.user.id}`)
      .set(bearer(actor.token));
    assert.equal(response.status, 200);
    assert.match(response.body.message, /banni/);
    const stored = await User.findById(target.user.id);
    assert.equal(stored.isBanned, true);
  });

  it("answers 400 when the ban target does not exist", async function () {
    const actor = await createAccount({ role: "admin" });
    const response = await request(app())
      .put("/user/ban/507f1f77bcf86cd799439011")
      .set(bearer(actor.token));
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Utilisateur non trouvé.");
  });
});
