function buildUser(overrides = {}) {
  return {
    nom: "Testeur",
    prenom: "Ada",
    cin: 12345678,
    identifiant: "TESTEUR001",
    email: "ada.testeur@esprit.tn",
    mdp: "Test-only-1!",
    role: "user",
    isVerified: true,
    isBanned: false,
    ...overrides,
  };
}

module.exports = { buildUser };
