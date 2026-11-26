import nodemailer from "nodemailer"

export interface MailOptions {
  to: string | string[]
  subject: string
  html: string
  text?: string
  from?: string
}

export async function sendMail({ to, subject, html, text, from }: MailOptions) {
  // Create transporter fresh each call so env vars are always current
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  const info = await transporter.sendMail({
    from: from ?? `"Legacy Keeper" <${process.env.SMTP_FROM}>`,
    to,
    subject,
    html,
    text,
  })

  return info
}
