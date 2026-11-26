import { NextResponse } from "next/server"
import { sendMail } from "@/lib/mailer"
import PocketBase from "pocketbase"

// GET /api/debug/test-payment-email?to=email@example.com
// Tests SMTP + PocketBase admin auth in isolation
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const to = searchParams.get("to")

  if (!to) {
    return NextResponse.json({ error: "Pass ?to=email@example.com" }, { status: 400 })
  }

  const results: Record<string, any> = {}

  // 1. Test PocketBase admin auth
  try {
    const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090")
    const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
    const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD
    results.pb_admin_email = adminEmail
    results.pb_url = process.env.NEXT_PUBLIC_POCKETBASE_URL

    if (adminEmail && adminPassword) {
      await pb.collection("_superusers").authWithPassword(adminEmail, adminPassword)
      results.pb_admin_auth = "success"

      // Try fetching first user
      try {
        const users = await pb.collection("users").getList(1, 1)
        results.pb_users_count = users.totalItems
        results.pb_first_user_email = users.items[0]?.email ?? "none"
      } catch (e: any) {
        results.pb_users_error = e.message
      }

      // Try fetching first debt_loan
      try {
        const loans = await pb.collection("debts_loans").getList(1, 1)
        results.pb_loans_count = loans.totalItems
        if (loans.items[0]) {
          results.pb_first_loan_user_id = loans.items[0].user_id
          results.pb_first_loan_is_locked = loans.items[0].is_locked
          results.pb_first_loan_approval_token = loans.items[0].approval_token ? "set" : "null"
        }
      } catch (e: any) {
        results.pb_loans_error = e.message
      }
    } else {
      results.pb_admin_auth = "skipped — no credentials"
    }
  } catch (e: any) {
    results.pb_admin_auth = `failed: ${e.message}`
  }

  // 2. Test SMTP
  results.smtp_host = process.env.SMTP_HOST
  results.smtp_port = process.env.SMTP_PORT
  results.smtp_user = process.env.SMTP_USER
  results.smtp_from = process.env.SMTP_FROM
  results.app_url = process.env.NEXT_PUBLIC_APP_URL

  try {
    await sendMail({
      to,
      subject: "Legacy Keeper — Email Test",
      html: `<p>This is a test email from Legacy Keeper. If you received this, SMTP is working correctly.</p><p>Sent at: ${new Date().toISOString()}</p>`,
    })
    results.smtp = "success — email sent"
  } catch (e: any) {
    results.smtp = `failed: ${e.message}`
    results.smtp_stack = e.stack?.split("\n").slice(0, 5).join(" | ")
  }

  return NextResponse.json(results, { status: 200 })
}
