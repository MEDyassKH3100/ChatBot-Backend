const assert = require("node:assert/strict");
const request = require("supertest");
const { app } = require("../../helpers/accounts");
const { isRefusal } = require("../../helpers/security");

describe("static files", function () {
  it("SEC-11 a static file is refused without a token", async function () {
    const icon = await request(app()).get("/favicon.ico");
    const nested = await request(app()).get("/public/favicon.ico");
    assert.equal(isRefusal(icon.status) && isRefusal(nested.status), true);
  });
});
