const assert = require("node:assert/strict");
const request = require("supertest");
const { loadApp } = require("../helpers/test-app");
const { signTestToken } = require("../helpers/test-auth");

describe("smoke", function () {
  it("imports the app without listening and answers HTTP", async function () {
    const app = loadApp();
    assert.equal(typeof app, "function");

    const list = await request(app).get("/user");
    assert.equal(typeof list.status, "number");

    const token = signTestToken({
      id: "507f1f77bcf86cd799439011",
      role: "user",
    });
    const profile = await request(app)
      .get("/user/profile")
      .set("Authorization", `Bearer ${token}`);
    assert.notEqual(profile.body.message, "Token invalide.");
  });
});
