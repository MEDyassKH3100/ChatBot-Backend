const assert = require("node:assert/strict");
const request = require("supertest");
const mongoose = require("mongoose");
const Attestation = require("../../model/attestation.model");
const { app, bearer, createAccount } = require("../helpers/accounts");

async function postAttestation(token, body) {
  return request(app()).post("/attestation").set(bearer(token)).send(body);
}

describe("attestation API", function () {
  it("rejects a create call without a token", async function () {
    const response = await request(app()).post("/attestation").send({
      course: "Informatique",
      year: "2026",
    });
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Accès refusé. Aucun token fourni.");
  });

  it("creates a reclamation for the token account with status En attente", async function () {
    const { user, token } = await createAccount();
    const response = await postAttestation(token, {
      course: "Informatique",
      year: "2026",
      type: "Reclamation",
    });
    assert.equal(response.status, 200);
    assert.equal(String(response.body.studentId), String(user.id));
    assert.equal(response.body.status, "En attente");
    assert.equal(response.body.type, "Reclamation");
    assert.equal(response.body.year, "2026/2027");
    assert.equal(response.body.fullName, `${user.prenom} ${user.nom}`);
    const stored = await Attestation.findById(response.body._id);
    assert.ok(stored);
  });

  it("reads, updates and deletes that attestation", async function () {
    const { token } = await createAccount();
    const created = await postAttestation(token, {
      course: "Reseau",
      year: "2025",
    });
    const id = created.body._id;

    const read = await request(app()).get(`/attestation/${id}`).set(bearer(token));
    assert.equal(read.status, 200);
    assert.equal(read.body.course, "Reseau");

    const updated = await request(app())
      .put(`/attestation/${id}`)
      .set(bearer(token))
      .send({ additionalDetails: "Detail synthetique" });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.additionalDetails, "Detail synthetique");

    const removed = await request(app()).delete(`/attestation/${id}`).set(bearer(token));
    assert.equal(removed.status, 200);
    assert.match(removed.body.message, /supprimée/);
    assert.equal(await Attestation.findById(id), null);
  });

  it("answers 400 for a malformed attestation id", async function () {
    const { token } = await createAccount();
    const response = await request(app())
      .get("/attestation/not-an-id")
      .set(bearer(token));
    assert.equal(response.status, 400);
    assert.match(response.body.message, /récupération de l'attestation/);
  });

  it("answers 400 when the attestation id does not exist", async function () {
    const { token } = await createAccount();
    const response = await request(app())
      .get(`/attestation/${new mongoose.Types.ObjectId()}`)
      .set(bearer(token));
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Attestation non trouvée");
  });

  it("lists only the token account on my-pdfs", async function () {
    const owner = await createAccount();
    const other = await createAccount();
    await postAttestation(owner.token, { course: "Info", year: "2026", type: "Reclamation" });
    await postAttestation(other.token, {
      course: "Math",
      year: "2026",
      type: "Attestation de Stage",
    });
    const response = await request(app())
      .get("/attestation/my-pdfs")
      .set(bearer(owner.token));
    assert.equal(response.status, 200);
    assert.equal(response.body.length, 1);
    assert.equal(response.body[0].type, "Reclamation");
  });

  it("returns stored attestations from GET /attestation", async function () {
    const { token } = await createAccount();
    const created = await postAttestation(token, { course: "Physique", year: "2024" });
    const response = await request(app()).get("/attestation").set(bearer(token));
    assert.equal(response.status, 200);
    assert.equal(Array.isArray(response.body), true);
    assert.ok(response.body.some((row) => String(row._id) === String(created.body._id)));
  });

  it("starts with no attestation left by the previous test", async function () {
    assert.equal(await Attestation.countDocuments(), 0);
  });
});
