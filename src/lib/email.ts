import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.NEXT_PUBLIC_BREVO_SMTP,
  port: Number(process.env.NEXT_PUBLIC_BREVO_PORT) || 587,
  secure: Number(process.env.NEXT_PUBLIC_BREVO_PORT) === 465,
  auth: {
    user: process.env.NEXT_PUBLIC_BREVO_SMTP_USER,
    pass: process.env.NEXT_PUBLIC_BREVO_SMTP_PASSWORD,
  },
});

interface BaseEmailProps {
  email: string;
  subject: string;
  html: string
}

export const sendEmail = async ({ email, subject, html }: BaseEmailProps) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.NEXT_PUBLIC_EMAIL_FROM,
      to: email,
      subject,
      html,
    });
    console.log("Email sent:", info);
    return info;
  } catch (error) {
    console.error("Email sending error:", error);
    throw error;
  }
};
