const assert = require("node:assert/strict");
const request = require("supertest");
const Attestation = require("../../../model/attestation.model");
const { buildAttestation } = require("../../fixtures/attestations.fixture");
const { app, createAccount, bearer } = require("../../helpers/accounts");
const {
  snapshotGeneratedPdfs,
  removeNewPdfs,
} = require("../../helpers/security");

describe("attestation year", function () {
  it("API-01 a string year generates a PDF whose URL does not use an absent port", async function () {
    const before = snapshotGeneratedPdfs();
    try {
      const account = await createAccount();
      const document = await Attestation.create(
        buildAttestation({ studentId: account.user.id, year: "2026" })
      );
      const response = await request(app())
        .post(`/attestation/generate-pdf/${document.id}`)
        .set(bearer(account.token));
      const url =
        response.body && typeof response.body.url === "string"
          ? response.body.url
          : "";
      assert.equal(response.status, 200);
      assert.equal(url.includes("undefined"), false);
    } finally {
      removeNewPdfs(before);
    }
  });
});
