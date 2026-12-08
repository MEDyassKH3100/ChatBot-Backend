const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");
const User = require("../../../model/user.model");
const { buildUser } = require("../../fixtures/users.fixture");

let sequence = 0;

function userData(overrides = {}) {
  sequence += 1;
  const letter = String.fromCharCode(96 + sequence);
  return buildUser({
    cin: 31000000 + sequence,
    identifiant: `U${String(sequence).padStart(9, "0")}`,
    email: `ada.case${letter}@esprit.tn`,
    ...overrides,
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

describe("User model", function () {
  it("stores a bcrypt hash instead of the submitted password", async function () {
    const plain = "Test-only-1!";
    const user = await User.create(userData({ mdp: plain }));
    assert.notEqual(user.mdp, plain);
    assert.equal(await bcrypt.compare(plain, user.mdp), true);
  });

  it("rejects a user without a nom", async function () {
    const error = await rejection(() => new User(userData({ nom: undefined })).validate());
    assert.equal(error.errors.nom.message, "Le nom est requis.");
  });

  it("rejects a nom that is not alphabetic", async function () {
    const error = await rejection(() => new User(userData({ nom: "Test1" })).validate());
    assert.match(error.errors.nom.message, /alphabétique/);
  });

  it("rejects an email that is not prenom.nom@esprit.tn", async function () {
    const error = await rejection(() =>
      new User(userData({ email: "ada@gmail.com" })).validate()
    );
    assert.match(error.errors.email.message, /esprit\.tn/);
  });

  it("lowercases the email before validation", async function () {
    const user = new User(userData({ email: "Ada.Casez@esprit.tn" }));
    await user.validate();
    assert.equal(user.email, "ada.casez@esprit.tn");
  });

  it("rejects a password that misses the strength rule", async function () {
    const error = await rejection(() => new User(userData({ mdp: "password" })).validate());
    assert.match(error.errors.mdp.message, /mot de passe doit être fort/);
  });

  it("requires cin and identifiant when the role is user", async function () {
    const error = await rejection(() =>
      new User(userData({ cin: undefined, identifiant: undefined })).validate()
    );
    assert.equal(error.errors.cin.kind, "required");
    assert.equal(error.errors.identifiant.kind, "required");
  });

  it("rejects a cin that is not eight digits", async function () {
    const error = await rejection(() => new User(userData({ cin: 1234 })).validate());
    assert.match(error.errors.cin.message, /CIN valide/);
  });

  it("allows an admin without cin and identifiant", async function () {
    const admin = new User(
      userData({ role: "admin", cin: undefined, identifiant: undefined })
    );
    await admin.validate();
    assert.equal(admin.role, "admin");
  });

  it("rejects a role outside user and admin", async function () {
    const error = await rejection(() => new User(userData({ role: "teacher" })).validate());
    assert.equal(error.errors.role.kind, "enum");
  });

  it("does not rewrite the hash when mdp is not modified", async function () {
    const user = await User.create(userData());
    const hash = user.mdp;
    user.nom = "Autre";
    await user.save();
    assert.equal(user.mdp, hash);
    assert.equal(await bcrypt.compare("Test-only-1!", user.mdp), true);
  });

  it("hashes a replacement password", async function () {
    const user = await User.create(userData());
    const previous = user.mdp;
    user.mdp = "Next-only-2!";
    await user.save();
    assert.notEqual(user.mdp, previous);
    assert.equal(await bcrypt.compare("Next-only-2!", user.mdp), true);
    assert.equal(await bcrypt.compare("Test-only-1!", user.mdp), false);
  });
});
