const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");
const request = require("supertest");
const User = require("../../../model/user.model");
const { app, createAccount } = require("../../helpers/accounts");
const { isRefusal } = require("../../helpers/security");

describe("password reset otp", function () {
  it("SEC-16 a Mongo operator in otp does not reset the password", async function () {
    const account = await createAccount();
    account.user.otp = 424242;
    account.user.otpExpire = new Date(Date.now() + 60000);
    await account.user.save();

    const before = await User.findById(account.user.id);
    const response = await request(app()).post("/user/resetpassword").send({
      email: account.user.email,
      otp: { $gt: 0 },
      mdp: "Next-only-2!",
    });
    const after = await User.findById(account.user.id);
    const passwordStillMatches = await bcrypt.compare(
      account.password,
      after.mdp
    );

    assert.deepEqual(
      {
        refused: isRefusal(response.status),
        passwordStillMatches,
        hashUnchanged: before.mdp === after.mdp,
        otpStillStored: after.otp === 424242,
      },
      {
        refused: true,
        passwordStillMatches: true,
        hashUnchanged: true,
        otpStillStored: true,
      }
    );
  });
});
