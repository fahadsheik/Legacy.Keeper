import { NextResponse } from "next/server"
import { sendMail } from "@/lib/mailer"

export async function POST(request: Request) {
  try {
    const { email } = await request.json()
    
    if (!email) {
      return NextResponse.json({ error: "Email required" }, { status: 400 })
    }

    console.log("=== Testing Email Configuration ===")
    console.log("Sending test email to:", email)
    console.log("SMTP Config:", {
      host: process.env.SMTP_HOST ? "✓ Set" : "✗ Missing",
      port: process.env.SMTP_PORT ? "✓ Set" : "✗ Missing",
      user: process.env.SMTP_USER ? "✓ Set" : "✗ Missing",
      password: process.env.SMTP_PASSWORD ? "✓ Set" : "✗ Missing",
      from: process.env.SMTP_FROM ? "✓ Set" : "✗ Missing",
    })

    await sendMail({
      to: email,
      subject: "Test Email from Legacy Keeper",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Test Email</h2>
          <p style="color: #555;">This is a test email from Legacy Keeper to verify email configuration.</p>
          <p style="color: #555;">If you received this, your email system is working correctly!</p>
          <p style="color: #888; font-size: 12px; margin-top: 30px;">
            Sent at: ${new Date().toLocaleString()}
          </p>
        </div>
      `,
    })

    console.log("✓ Test email sent successfully")
    return NextResponse.json({ success: true, message: "Test email sent successfully" })
  } catch (e: any) {
    console.error("✗ Failed to send test email:", e)
    return NextResponse.json({ 
      success: false, 
      error: e.message,
      details: e.toString(),
    }, { status: 500 })
  }
}
