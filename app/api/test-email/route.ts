import { NextResponse } from "next/server"

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const { sendMail } = await import("@/lib/mailer")

  await sendMail({
    to: process.env.SMTP_FROM!,
    subject: "Legacy Keeper — SMTP Test",
    html: "<h2>It works!</h2><p>Your SMTP setup is configured correctly.</p>",
    text: "It works! Your SMTP setup is configured correctly.",
  })

  return NextResponse.json({ success: true, message: "Test email sent." })
}
