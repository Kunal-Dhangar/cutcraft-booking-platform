const nodemailer = require("nodemailer");

async function sendEmail({ to, subject, text }) {
  let transporter;

  if (process.env.NODE_ENV === "production") {
    // ✅ Production: Gmail with App Password
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS, // App password
      },
    });
  } else {
    // ✅ Development: Ethereal test account
    let testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }

  // Email options
  let mailOptions = {
    from: `"Barber Shop" <${process.env.GMAIL_USER || "test@barber.dev"}>`,
    to,
    subject,
    text,
  };

  // Send mail
  let info = await transporter.sendMail(mailOptions);

  if (process.env.NODE_ENV !== "production") {
    console.log("📧 Preview URL (Ethereal): " + nodemailer.getTestMessageUrl(info));
  }

  return info;
}

module.exports = sendEmail;
