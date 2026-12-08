const mongoose = require("mongoose");
const User = require("../../model/user.model");
const { buildUser } = require("../fixtures/users.fixture");
const { loadApp } = require("./test-app");
const { signTestToken } = require("./test-auth");

let sequence = 0;

function createAccount(overrides = {}) {
  sequence += 1;
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  const first = alphabet[Math.floor((sequence - 1) / 26) % 26];
  const second = alphabet[(sequence - 1) % 26];
  const data = buildUser({
    cin: 52000000 + sequence,
    identifiant: `I${String(sequence).padStart(9, "0")}`,
    email: `api.${first}${second}case@esprit.tn`,
    isVerified: true,
    isBanned: false,
    ...overrides,
  });
  return User.create(data).then((user) => {
    const token = signTestToken({ id: String(user.id), role: user.role });
    return { user, token, password: data.mdp };
  });
}

function bearer(token) {
  return { Authorization: `Bearer ${token}` };
}

function app() {
  return loadApp();
}

function memoryDatabaseName() {
  return mongoose.connection.name;
}

module.exports = { createAccount, bearer, app, memoryDatabaseName };
