const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const auth = require("../../../auth");
const { signTestToken } = require("../../helpers/test-auth");

function invoke(req) {
  return new Promise((resolve, reject) => {
    const res = {
      statusCode: null,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        resolve({ next: false, res: this });
        return this;
      },
    };
    try {
      auth(req, res, () => resolve({ next: true, req, res }));
    } catch (error) {
      reject(error);
    }
  });
}

describe("auth middleware", function () {
  it("answers 400 when the bearer token is missing", async function () {
    const result = await invoke({ headers: {} });
    assert.equal(result.next, false);
    assert.equal(result.res.statusCode, 400);
    assert.equal(result.res.body.message, "Accès refusé. Aucun token fourni.");
  });

  it("answers 400 when the token cannot be verified", async function () {
    const result = await invoke({ headers: { authorization: "Bearer not-a-token" } });
    assert.equal(result.next, false);
    assert.equal(result.res.statusCode, 400);
    assert.equal(result.res.body.message, "Token invalide.");
  });

  it("answers 400 when the token is expired", async function () {
    const token = jwt.sign(
      { id: "507f1f77bcf86cd799439011", role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "-1s" }
    );
    const result = await invoke({ headers: { authorization: `Bearer ${token}` } });
    assert.equal(result.next, false);
    assert.equal(result.res.statusCode, 400);
    assert.equal(result.res.body.message, "Token invalide.");
  });

  it("sets req.user from a token signed with the test secret", async function () {
    const token = signTestToken({
      id: "507f1f77bcf86cd799439011",
      role: "user",
    });
    const result = await invoke({ headers: { authorization: `Bearer ${token}` } });
    assert.equal(result.next, true);
    assert.equal(result.req.user.id, "507f1f77bcf86cd799439011");
    assert.equal(result.req.user.role, "user");
  });
});
