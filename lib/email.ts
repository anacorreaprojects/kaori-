
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail(
  to: string,
  subject: string,
  html: string
) {
  const user = process.env.SMTP_USER;

  if (!user || !process.env.SMTP_PASS) {
    throw new Error("Configuração SMTP incompleta.");
  }

  await transporter.sendMail({
    from: `"Kaori" <${user}>`,
    to,
    subject,
    html,
  });
}
