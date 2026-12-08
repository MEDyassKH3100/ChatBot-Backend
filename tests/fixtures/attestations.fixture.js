function buildAttestation(overrides = {}) {
  return {
    type: "Reclamation",
    fullName: "Ada Testeur",
    course: "Informatique",
    year: "2026",
    ...overrides,
  };
}

function buildStageAttestation(overrides = {}) {
  return buildAttestation({
    type: "Attestation de Stage",
    ...overrides,
  });
}

module.exports = { buildAttestation, buildStageAttestation };
