const assert = require("node:assert/strict");
const adminauth = require("../../../adminauth");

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
      adminauth(req, res, () => resolve({ next: true, req, res }));
    } catch (error) {
      reject(error);
    }
  });
}

describe("adminauth middleware", function () {
  it("answers 400 when the role is not admin", async function () {
    const result = await invoke({ user: { role: "user" } });
    assert.equal(result.next, false);
    assert.equal(result.res.statusCode, 400);
    assert.match(result.res.body.message, /administrateur/);
  });

  it("calls next when the role is admin", async function () {
    const result = await invoke({ user: { role: "admin" } });
    assert.equal(result.next, true);
  });

  it("throws when req.user is missing", async function () {
    await assert.rejects(() => invoke({}), TypeError);
  });
});
