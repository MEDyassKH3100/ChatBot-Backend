const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");
const request = require("supertest");
const User = require("../../../model/user.model");
const { app, createAccount, bearer } = require("../../helpers/accounts");
const {
  isRefusal,
  sensitiveLoginKeys,
  otpUsesMathRandom,
  readSource,
} = require("../../helpers/security");

describe("session and credential checks", function () {
  it("SEC-05 login response omits the password hash, OTP and stored token", async function () {
    const account = await createAccount();
    const response = await request(app()).post("/user/login").send({
      email: account.user.email,
      mdp: account.password,
    });
    assert.equal(response.status, 200);
    assert.deepEqual(sensitiveLoginKeys(response.body), []);
  });

  it("SEC-08 login refuses an account marked isBanned", async function () {
    const account = await createAccount({ isBanned: true });
    const response = await request(app()).post("/user/login").send({
      email: account.user.email,
      mdp: account.password,
    });
    assert.equal(isRefusal(response.status), true);
  });

  it("SEC-09 an admin token is refused after the stored role changes", async function () {
    const admin = await createAccount({ role: "admin" });
    await User.updateOne({ _id: admin.user.id }, { role: "user" });
    const response = await request(app())
      .get("/admin/total-users")
      .set(bearer(admin.token));
    assert.equal(isRefusal(response.status), true);
  });

  it("SEC-10 an OTP from another account does not reset a password", async function () {
    const owner = await createAccount();
    const other = await createAccount();
    other.user.otp = 424242;
    other.user.otpExpire = new Date(Date.now() + 60000);
    await other.user.save();

    const response = await request(app()).post("/user/resetpassword").send({
      email: owner.user.email,
      otp: 424242,
      mdp: "Next-only-2!",
    });

    const otherAfter = await User.findById(other.user.id);
    const otherUnchanged = await bcrypt.compare(
      other.password,
      otherAfter.mdp
    );
    assert.equal(isRefusal(response.status) && otherUnchanged, true);
  });

  it("SEC-10 the OTP generator no longer uses Math.random", function () {
    const source = readSource("controller/user.controller.js");
    assert.equal(otpUsesMathRandom(source), false);
  });
});
