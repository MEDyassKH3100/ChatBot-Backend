const assert = require("node:assert/strict");
const request = require("supertest");
const Attestation = require("../../model/attestation.model");
const { buildAttestation, buildStageAttestation } = require("../fixtures/attestations.fixture");
const { app, bearer, createAccount } = require("../helpers/accounts");

async function asAdmin() {
  return createAccount({ role: "admin" });
}

describe("admin API", function () {
  it("refuses a user token on total-users", async function () {
    const { token } = await createAccount();
    const response = await request(app()).get("/admin/total-users").set(bearer(token));
    assert.equal(response.status, 400);
    assert.match(response.body.message, /administrateur/);
  });

  it("refuses a missing token on total-users", async function () {
    const response = await request(app()).get("/admin/total-users");
    assert.equal(response.status, 400);
    assert.equal(response.body.message, "Accès refusé. Aucun token fourni.");
  });

  it("counts users, admins, reclamations and stage requests", async function () {
    const admin = await asAdmin();
    await createAccount();
    const student = await createAccount();
    await Attestation.create(buildAttestation({ studentId: student.user.id }));
    await Attestation.create(buildStageAttestation({ studentId: student.user.id }));
    const headers = bearer(admin.token);
    const users = await request(app()).get("/admin/total-users").set(headers);
    const clients = await request(app()).get("/admin/total-clients").set(headers);
    const admins = await request(app()).get("/admin/total-admins").set(headers);
    const attestations = await request(app()).get("/admin/total-attestations").set(headers);
    const reclamations = await request(app()).get("/admin/total-reclamations").set(headers);
    const stage = await request(app()).get("/admin/total-attestations-stage").set(headers);

    assert.equal(users.status, 200);
    assert.equal(users.body.totalUsers, 2);
    assert.equal(clients.status, 200);
    assert.equal(clients.body.totalClients, 3);
    assert.equal(admins.status, 200);
    assert.equal(admins.body.totalAdmins, 1);
    assert.equal(attestations.status, 200);
    assert.equal(attestations.body.totalAttestations, 2);
    assert.equal(reclamations.status, 200);
    assert.equal(reclamations.body.totalReclamations, 1);
    assert.equal(stage.status, 200);
    assert.equal(stage.body.totalAttestationsStage, 1);
  });

  it("returns an activity list for an admin token", async function () {
    const admin = await asAdmin();
    const response = await request(app()).get("/admin/activities").set(bearer(admin.token));
    assert.equal(response.status, 200);
    assert.equal(Array.isArray(response.body), true);
  });

  it("filters users by a scalar role", async function () {
    const admin = await asAdmin();
    const response = await request(app())
      .get("/admin/filter-users")
      .query({ role: "admin" })
      .set(bearer(admin.token));
    assert.equal(response.status, 200);
    assert.ok(response.body.every((row) => row.role === "admin"));
  });

  it("filters attestations by a scalar type", async function () {
    const admin = await asAdmin();
    const student = await createAccount();
    await Attestation.create(buildAttestation({ studentId: student.user.id }));
    const response = await request(app())
      .get("/admin/filter-attestations")
      .query({ type: "Reclamation" })
      .set(bearer(admin.token));
    assert.equal(response.status, 200);
    assert.equal(response.body.length, 1);
    assert.equal(response.body[0].type, "Reclamation");
  });
});
