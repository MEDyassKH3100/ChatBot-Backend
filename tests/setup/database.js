const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server-core");

const BINARY_VERSION = "7.0.14";
const DATABASE_NAME = "esprit-test";

let memoryServer;

function assertIsolatedUri(uri) {
  const parsed = new URL(uri);
  const dbName = decodeURIComponent(parsed.pathname.replace(/^\//, "").split("/")[0] || "");
  const onProductionPort = parsed.port === "27017";
  if (dbName === "owner" || uri.includes("/owner") || onProductionPort) {
    throw new Error("Refusing to connect tests to the owner database");
  }
}

async function startMemoryDatabase() {
  memoryServer = await MongoMemoryServer.create({
    binary: { version: BINARY_VERSION },
    instance: { dbName: DATABASE_NAME },
  });
  const uri = memoryServer.getUri(DATABASE_NAME);
  assertIsolatedUri(uri);
  await mongoose.connect(uri);
  const info = await mongoose.connection.db.admin().command({ buildInfo: 1 });
  if (!String(info.version).startsWith("7.0.")) {
    throw new Error("Refusing a MongoDB server that is not 7.0");
  }
  if (mongoose.connection.name === "owner" || mongoose.connection.port === 27017) {
    throw new Error("Refusing to connect tests to the owner database");
  }
  return uri;
}

async function clearCollections() {
  const collections = mongoose.connection.collections;
  for (const name of Object.keys(collections)) {
    await collections[name].deleteMany({});
  }
}

async function stopMemoryDatabase() {
  await clearCollections();
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = undefined;
  }
}

module.exports = {
  assertIsolatedUri,
  startMemoryDatabase,
  clearCollections,
  stopMemoryDatabase,
};
