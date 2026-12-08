const {
  startMemoryDatabase,
  clearCollections,
  stopMemoryDatabase,
} = require("./database");

exports.mochaHooks = {
  async beforeAll() {
    this.timeout(120000);
    await startMemoryDatabase();
  },
  async afterEach() {
    await clearCollections();
  },
  async afterAll() {
    await stopMemoryDatabase();
  },
};
