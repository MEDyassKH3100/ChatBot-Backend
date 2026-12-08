const assert = require("node:assert/strict");
const request = require("supertest");
const { app, createAccount, bearer } = require("../../helpers/accounts");
const { buildAttestation } = require("../../fixtures/attestations.fixture");
const Attestation = require("../../../model/attestation.model");

describe("query filters", function () {
  it("SEC-04 filter-users refuses a query operator", async function () {
    const admin = await createAccount({ role: "admin" });
    await createAccount();
    const response = await request(app())
      .get("/admin/filter-users")
      .query({ role: { $ne: "absent-role" } })
      .set(bearer(admin.token));
    assert.equal(response.status, 400);
    assert.equal(Array.isArray(response.body), false);
  });

  it("SEC-04 filter-attestations refuses a query operator", async function () {
    const admin = await createAccount({ role: "admin" });
    const owner = await createAccount();
    await Attestation.create(
      buildAttestation({ studentId: owner.user.id, year: "2026" })
    );
    const response = await request(app())
      .get("/admin/filter-attestations")
      .query({ year: { $ne: "1999" } })
      .set(bearer(admin.token));
    assert.equal(response.status, 400);
    assert.equal(Array.isArray(response.body), false);
  });
});
