const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const User = require("../../../model/user.model");
const Attestation = require("../../../model/attestation.model");
const { buildUser } = require("../../fixtures/users.fixture");
const { buildAttestation, buildStageAttestation } = require("../../fixtures/attestations.fixture");

let sequence = 0;

function userData() {
  sequence += 1;
  const letter = String.fromCharCode(96 + sequence);
  return buildUser({
    cin: 41000000 + sequence,
    identifiant: `A${String(sequence).padStart(9, "0")}`,
    email: `lia.case${letter}@esprit.tn`,
  });
}

async function rejection(run) {
  try {
    await run();
  } catch (error) {
    return error;
  }
  assert.fail("expected a rejection");
}

describe("Attestation model", function () {
  it("is the only stored document model", function () {
    assert.equal(Attestation.modelName, "Attestation");
    assert.equal(mongoose.models.Document, undefined);
  });

  it("requires studentId, type, fullName, course and year", async function () {
    const error = await rejection(() => new Attestation({}).validate());
    for (const field of ["studentId", "type", "fullName", "course", "year"]) {
      assert.equal(error.errors[field].kind, "required");
    }
  });

  it("keeps year as a string", async function () {
    assert.equal(Attestation.schema.path("year").instance, "String");
    const user = await User.create(userData());
    const saved = await Attestation.create(
      buildAttestation({ studentId: user._id, year: "2026" })
    );
    assert.equal(saved.year, "2026");
    assert.equal(typeof saved.year, "string");
  });

  it("accepts only Validé, En attente and Refusé", async function () {
    const user = await User.create(userData());
    const error = await rejection(() =>
      new Attestation(
        buildAttestation({ studentId: user._id, status: "Brouillon" })
      ).validate()
    );
    assert.equal(error.errors.status.kind, "enum");
  });

  it("defaults status to En attente", function () {
    const doc = new Attestation(buildAttestation({ studentId: new mongoose.Types.ObjectId() }));
    assert.equal(doc.status, "En attente");
  });

  it("rewrites fullName from the linked account on save", async function () {
    const user = await User.create(userData());
    const saved = await Attestation.create(
      buildAttestation({ studentId: user._id, fullName: "Autre Personne" })
    );
    assert.equal(saved.fullName, `${user.prenom} ${user.nom}`);
  });

  it("keeps the given fullName when the account does not exist", async function () {
    const saved = await Attestation.create(
      buildAttestation({
        studentId: new mongoose.Types.ObjectId(),
        fullName: "Compte Absent",
      })
    );
    assert.equal(saved.fullName, "Compte Absent");
  });

  it("stores a stage request as an attestation type", async function () {
    const user = await User.create(userData());
    const saved = await Attestation.create(
      buildStageAttestation({ studentId: user._id })
    );
    assert.equal(saved.type, "Attestation de Stage");
  });
});
