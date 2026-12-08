const assert = require("node:assert/strict");
const request = require("supertest");
const User = require("../../model/user.model");
const { buildUser } = require("../fixtures/users.fixture");
const { app, createAccount, memoryDatabaseName } = require("../helpers/accounts");

describe("authentication API", function () {
  it("uses the temporary database", function () {
    assert.equal(memoryDatabaseName(), "esprit-test");
  });

  it("registers a synthetic account without leaving the test process", async function () {
    const body = buildUser({
      cin: 61000001,
      identifiant: "I610000001",
      email: "ada.regone@esprit.tn",
    });
    delete body.isVerified;
    delete body.isBanned;
    const response = await request(app()).post("/user").send(body);
    assert.equal(response.status, 200);
    assert.match(response.body.message, /Inscription réussie/);
    const stored = await User.findOne({ email: "ada.regone@esprit.tn" });
    assert.ok(stored);
    assert.equal(stored.isVerified, false);
  });

  it("rejects a second registration of the same email", async function () {
    const body = buildUser({
      cin: 61000002,
      identifiant: "I610000002",
      email: "ada.regtwo@esprit.tn",
    });
    await request(app()).post("/user").send(body);
    const again = await request(app()).post("/user").send(body);
    assert.equal(again.status, 400);
    assert.match(again.body.message, /existe déjà/);
  });

  it("returns a token for a verified account that is not banned", async function () {
    const { user, password } = await createAccount();
    const response = await request(app()).post("/user/login").send({
      email: user.email,
      mdp: password,
    });
    assert.equal(response.status, 200);
    assert.equal(typeof response.body.token, "string");
    assert.ok(response.body.token.length > 0);
  });

  it("rejects a login with the wrong password", async function () {
    const { user } = await createAccount();
    const response = await request(app()).post("/user/login").send({
      email: user.email,
      mdp: "Wrong-only-9!",
    });
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Mot de passe incorrect");
  });

  it("rejects a login for an unknown email", async function () {
    const response = await request(app()).post("/user/login").send({
      email: "ada.inconnu@esprit.tn",
      mdp: "Test-only-1!",
    });
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Utilisateur non trouvé");
  });

  it("rejects a missing bearer token on the profile route", async function () {
    const response = await request(app()).get("/user/profile");
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Accès refusé. Aucun token fourni.");
  });

  it("rejects an unverifiable bearer token", async function () {
    const response = await request(app())
      .get("/user/profile")
      .set("Authorization", "Bearer not-a-token");
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Token invalide.");
  });

  it("verifies an account from its stored token", async function () {
    const { user } = await createAccount({
      verificationToken: "verify-token-synthetique",
      verificationExpire: new Date(Date.now() + 60 * 60 * 1000),
      isVerified: false,
    });
    const response = await request(app()).get(
      "/user/verifyemail/verify-token-synthetique"
    );
    assert.equal(response.status, 200);
    assert.match(response.text, /vérifié/);
    const stored = await User.findById(user.id);
    assert.equal(stored.isVerified, true);
  });

  it("rejects an unknown verification token", async function () {
    const response = await request(app()).get("/user/verifyemail/inconnu");
    assert.equal(response.status, 400);
    assert.match(response.text, /invalide ou a expiré/);
  });

  it("answers 400 when the forgotten email is unknown", async function () {
    const response = await request(app())
      .post("/user/forgotpassword")
      .send({ email: "ada.absent@esprit.tn" });
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Utilisateur non trouvé");
  });

  it("accepts a forgot-password request for a stored account", async function () {
    const { user } = await createAccount();
    const response = await request(app())
      .post("/user/forgotpassword")
      .send({ email: user.email });
    assert.equal(response.status, 200);
    assert.match(response.body.message, /OTP/);
  });

  it("rejects an unknown OTP", async function () {
    const response = await request(app()).post("/user/resetpassword").send({
      otp: 111111,
      mdp: "Next-only-2!",
    });
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "OTP invalide ou expiré");
  });

  it("resets the password when the stored OTP is still valid", async function () {
    const { user } = await createAccount({
      otp: 424242,
      otpExpire: new Date(Date.now() + 10 * 60 * 1000),
    });
    const response = await request(app()).post("/user/resetpassword").send({
      email: user.email,
      otp: 424242,
      mdp: "Next-only-2!",
    });
    assert.equal(response.status, 200);
    const login = await request(app()).post("/user/login").send({
      email: user.email,
      mdp: "Next-only-2!",
    });
    assert.equal(login.status, 200);
    assert.equal(typeof login.body.token, "string");
  });
});
