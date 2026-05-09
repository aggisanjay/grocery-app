import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS?.replace(/\s/g, ""),
  },
});

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("⚠️ SMTP Credentials missing! Email NOT SENT.");
    console.warn(`[Email Preview] To: ${to}, Subject: ${subject}`);
    return;
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || `"Grocery Go" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
      text,
    });
    console.log(`✅ Email sent successfully to ${to}`);
  } catch (error) {
    console.error("❌ Nodemailer Error:", error.message);
    if (error.code === 'EAUTH') {
      console.error("👉 TIP: Check your SMTP_USER and SMTP_PASS (App Password).");
    }
    throw error;
  }
};
