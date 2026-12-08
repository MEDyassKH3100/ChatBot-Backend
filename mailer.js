const nodemailer = require("nodemailer");

function createMailTransport() {
  if (process.env.NODE_ENV === "test") {
    return nodemailer.createTransport({ jsonTransport: true });
  }
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;
  if (!user || !pass) {
    throw new Error("MAIL_USER and MAIL_PASS are required");
  }
  return nodemailer.createTransport({
    service: "Gmail",
    auth: { user, pass },
  });
}

module.exports = createMailTransport();
