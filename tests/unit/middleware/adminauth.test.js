const assert = require("node:assert/strict");
const adminauth = require("../../../adminauth");
const User = require("../../../model/user.model");
const { buildUser } = require("../../fixtures/users.fixture");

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
      const returned = adminauth(req, res, (error) =>
        resolve({ next: true, error: error || null, req, res })
      );
      Promise.resolve(returned).then(
        () => {},
        (error) => resolve({ next: false, error, crashed: true })
      );
    } catch (error) {
      reject(error);
    }
  });
}

describe("adminauth middleware", function () {
  it("answers 400 when the role is not admin", async function () {
    const stored = await User.create(buildUser({
      cin: 61000021,
      identifiant: "I610000021",
      email: "ada.authuse@esprit.tn",
      role: "user",
    }));
    const result = await invoke({ user: { id: stored.id, role: "user" } });
    assert.equal(result.next, false);
    assert.equal(result.res.statusCode, 400);
    assert.match(result.res.body.message, /administrateur/);
  });

  it("calls next when the stored role is admin", async function () {
    const stored = await User.create(buildUser({
      cin: 61000022,
      identifiant: "I610000022",
      email: "ada.authadm@esprit.tn",
      role: "admin",
    }));
    const result = await invoke({ user: { id: stored.id, role: "user" } });
    assert.equal(result.next, true);
  });

  it("throws when req.user is missing", async function () {
    await assert.rejects(() => invoke({}), TypeError);
  });

  it("forwards a stored-role lookup error", async function () {
    const result = await invoke({ user: { id: "not-an-id", role: "admin" } });
    assert.equal(result.crashed, undefined);
    assert.equal(result.next, true);
    assert.equal(result.error instanceof Error, true);
  });
});
