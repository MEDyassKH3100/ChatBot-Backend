const assert = require("node:assert/strict");
const request = require("supertest");
const Attestation = require("../../../model/attestation.model");
const { buildAttestation } = require("../../fixtures/attestations.fixture");
const { app, createAccount, bearer } = require("../../helpers/accounts");
const {
  snapshotGeneratedPdfs,
  removeNewPdfs,
} = require("../../helpers/security");

function identifiers(body) {
  const rows = Array.isArray(body) ? body : [];
  return rows.map((row) => String(row._id || row.id || ""));
}

describe("attestation access", function () {
  async function pair() {
    const owner = await createAccount();
    const other = await createAccount();
    const document = await Attestation.create(
      buildAttestation({ studentId: owner.user.id, year: "2026" })
    );
    return { owner, other, document };
  }

  it("SEC-07 a list does not include another account's attestation", async function () {
    const { other, document } = await pair();
    const response = await request(app())
      .get("/attestation")
      .set(bearer(other.token));
    assert.equal(identifiers(response.body).includes(String(document.id)), false);
  });

  it("SEC-07 reading another account's attestation is forbidden", async function () {
    const { other, document } = await pair();
    const response = await request(app())
      .get(`/attestation/${document.id}`)
      .set(bearer(other.token));
    assert.equal(response.status, 403);
  });

  it("SEC-07 updating another account's attestation is forbidden", async function () {
    const { other, document } = await pair();
    const response = await request(app())
      .put(`/attestation/${document.id}`)
      .set(bearer(other.token))
      .send({ additionalDetails: "note" });
    const stored = await Attestation.findById(document.id);
    assert.equal(response.status, 403);
    assert.equal(stored.additionalDetails, "");
  });

  it("SEC-07 deleting another account's attestation is forbidden", async function () {
    const { other, document } = await pair();
    const response = await request(app())
      .delete(`/attestation/${document.id}`)
      .set(bearer(other.token));
    const stored = await Attestation.findById(document.id);
    assert.equal(response.status, 403);
    assert.ok(stored);
  });

  it("SEC-07 generating a PDF for another account's attestation is forbidden", async function () {
    const before = snapshotGeneratedPdfs();
    try {
      const { other, document } = await pair();
      const response = await request(app())
        .post(`/attestation/generate-pdf/${document.id}`)
        .set(bearer(other.token));
      assert.equal(response.status, 403);
    } finally {
      removeNewPdfs(before);
    }
  });

  it("SEC-07 an update ignores status sent in the body", async function () {
    const owner = await createAccount();
    const document = await Attestation.create(
      buildAttestation({ studentId: owner.user.id, year: "2026" })
    );
    await request(app())
      .put(`/attestation/${document.id}`)
      .set(bearer(owner.token))
      .send({ status: "Validé" });
    const stored = await Attestation.findById(document.id);
    assert.equal(stored.status, "En attente");
  });

  it("SEC-07 an update ignores studentId sent in the body", async function () {
    const owner = await createAccount();
    const other = await createAccount();
    const document = await Attestation.create(
      buildAttestation({ studentId: owner.user.id, year: "2026" })
    );
    await request(app())
      .put(`/attestation/${document.id}`)
      .set(bearer(owner.token))
      .send({ studentId: other.user.id });
    const stored = await Attestation.findById(document.id);
    assert.equal(String(stored.studentId), String(owner.user.id));
  });

  it("SEC-07 an update ignores pdfPath sent in the body", async function () {
    const owner = await createAccount();
    const document = await Attestation.create(
      buildAttestation({ studentId: owner.user.id, year: "2026" })
    );
    await request(app())
      .put(`/attestation/${document.id}`)
      .set(bearer(owner.token))
      .send({ pdfPath: "public/not-allowed.pdf" });
    const stored = await Attestation.findById(document.id);
    assert.equal(stored.pdfPath || "", "");
  });
});
