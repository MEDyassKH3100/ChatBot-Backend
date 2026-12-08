const assert = require("node:assert/strict");
const request = require("supertest");
const { app, createAccount, bearer } = require("../../helpers/accounts");

describe("hardening", function () {
  it("SEC-13 login answers 429 after repeated attempts", async function () {
    let response;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      response = await request(app())
        .post("/user/login")
        .set("x-rate-key", "sec-13-login")
        .send({ email: "absent.personne@esprit.tn", mdp: "Wrong1!pass" });
    }
    assert.equal(response.status, 429);
    assert.equal(response.body.error, undefined);
    assert.match(response.body.message, /tentatives/);
  });

  it("SEC-13 an OTP request answers 429 after repeated attempts", async function () {
    let response;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      response = await request(app())
        .post("/user/forgotpassword")
        .set("x-rate-key", "sec-13-otp")
        .send({ email: "absent.personne@esprit.tn" });
    }
    assert.equal(response.status, 429);
    assert.equal(response.body.error, undefined);
    assert.match(response.body.message, /tentatives/);
  });

  it("SEC-15 a request without Origin still reaches the API and receives nosniff", async function () {
    const response = await request(app()).get("/user");
    assert.equal(response.status, 401);
    assert.equal(response.headers["x-content-type-options"], "nosniff");
    assert.equal(response.headers["access-control-allow-origin"], undefined);
  });

  it("ARCH-03 an oversized body is refused without an exception object", async function () {
    const response = await request(app())
      .post("/user/login")
      .send({ email: "a".repeat(120 * 1024), mdp: "x" });
    assert.equal(response.status, 413);
    assert.equal(response.body.error, undefined);
    assert.equal(JSON.stringify(response.body).includes("stack"), false);
    assert.match(response.body.message, /volumineuse/);
  });

  it("ARCH-03 a failed attestation read does not return the exception", async function () {
    const account = await createAccount();
    const response = await request(app())
      .get("/attestation/not-an-id")
      .set(bearer(account.token));
    assert.equal(response.status, 400);
    assert.equal(response.body.error, undefined);
    assert.equal(JSON.stringify(response.body).includes("stack"), false);
    assert.match(response.body.message, /récupération de l'attestation/);
  });
});
