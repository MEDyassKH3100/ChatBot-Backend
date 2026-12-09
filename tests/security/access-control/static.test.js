const assert = require("node:assert/strict");
const request = require("supertest");
const Attestation = require("../../../model/attestation.model");
const { buildAttestation } = require("../../fixtures/attestations.fixture");
const { app, createAccount, bearer } = require("../../helpers/accounts");
const {
  isRefusal,
  snapshotGeneratedPdfs,
  removeNewPdfs,
} = require("../../helpers/security");

describe("static files", function () {
  it("SEC-11 a static file is refused without a token", async function () {
    const icon = await request(app()).get("/favicon.ico");
    const nested = await request(app()).get("/public/favicon.ico");
    assert.equal(isRefusal(icon.status) && isRefusal(nested.status), true);
  });

  it("SEC-18 another account cannot read a generated PDF", async function () {
    const before = snapshotGeneratedPdfs();
    try {
      const owner = await createAccount();
      const other = await createAccount();
      const document = await Attestation.create(
        buildAttestation({ studentId: owner.user.id, year: "2026" })
      );
      const created = await request(app())
        .post(`/attestation/generate-pdf/${document.id}`)
        .set(bearer(owner.token));
      const name = String(created.body && created.body.url).split("/public/")[1];
      const foreign = await request(app())
        .get(`/public/${name}`)
        .set(bearer(other.token));
      const own = await request(app())
        .get(`/public/${name}`)
        .set(bearer(owner.token));
      const stored = await Attestation.findById(document.id);
      assert.equal(created.status, 200);
      assert.equal(foreign.status, 403);
      assert.equal(own.status, 200);
      assert.equal(stored.pdfPath, name);
      assert.equal(String(stored.pdfPath).includes("/"), false);
    } finally {
      removeNewPdfs(before);
    }
  });
});
