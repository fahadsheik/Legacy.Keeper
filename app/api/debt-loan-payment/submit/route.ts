import { NextResponse } from "next/server"
import PocketBase from "pocketbase"
import crypto from "crypto"
import { sendMail } from "@/lib/mailer"
import { paymentConfirmationEmail } from "@/lib/email-templates"
import { cookies } from "next/headers"

// GET /api/debt-loan-payment/submit?debtLoanId=xxx&amount=100&to=email — test without UI
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const debtLoanId = searchParams.get("debtLoanId")
  const amount = parseFloat(searchParams.get("amount") ?? "0")
  const overrideTo = searchParams.get("to") // optional: override recipient

  if (!debtLoanId || !amount) {
    return NextResponse.json({ error: "Pass ?debtLoanId=xxx&amount=100" }, { status: 400 })
  }

  const steps: string[] = []

  try {
    const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090")
    await pb.collection("_superusers").authWithPassword(
      process.env.POCKETBASE_ADMIN_EMAIL!,
      process.env.POCKETBASE_ADMIN_PASSWORD!
    )
    steps.push("pb admin auth: ok")

    const entry = await pb.collection("debts_loans").getOne(debtLoanId)
    steps.push(`entry found: ${entry.id}, user_id: ${entry.user_id}`)

    const creatorRecord = await pb.collection("users").getOne(entry.user_id)
    const creatorEmail = overrideTo ?? creatorRecord.email
    steps.push(`creator email: ${creatorEmail}`)

    const confirmToken = crypto.randomBytes(32).toString("hex")
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")
    const confirmUrl = `${appUrl}/api/debt-loan-payment/confirm?token=${confirmToken}&action=confirm`
    const rejectUrl = `${appUrl}/api/debt-loan-payment/reject?token=${confirmToken}`

    const { subject, html } = paymentConfirmationEmail({
      payerName: "Test User",
      amount,
      note: "Test payment",
      originalAmount: entry.amount,
      remainingDue: Math.max(0, (entry.amount_due ?? entry.amount) - amount),
      confirmUrl,
      rejectUrl,
    })
    steps.push(`template rendered, subject: ${subject}`)

    await sendMail({ to: creatorEmail, subject, html })
    steps.push(`email sent to: ${creatorEmail}`)

    return NextResponse.json({ success: true, steps })
  } catch (e: any) {
    return NextResponse.json({ error: e.message, steps }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { debtLoanId, amount, note } = body

    if (!debtLoanId || !amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 })
    }

    // Get user from cookie
    const cookieStore = await cookies()
    const pbAuthCookie = cookieStore.get("pb_auth")?.value
    if (!pbAuthCookie) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    let userId: string
    let userEmail: string
    let userName: string
    try {
      const parsed = JSON.parse(pbAuthCookie)
      userId = parsed.record?.id
      userEmail = parsed.record?.email
      userName = parsed.record?.name ?? parsed.record?.email ?? "Someone"
    } catch {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 })
    }

    // Admin PocketBase client
    const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090")
    const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
    const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD
    if (adminEmail && adminPassword) {
      await pb.collection("_superusers").authWithPassword(adminEmail, adminPassword)
    }

    // Fetch the debt/loan entry
    const entry = await pb.collection("debts_loans").getOne(debtLoanId)

    const confirmToken = crypto.randomBytes(32).toString("hex")
    const currentDue = entry.amount_due ?? entry.amount
    const remainingDue = Math.max(0, currentDue - amount)

    // Create payment record
    const payment = await pb.collection("debt_loan_payments").create({
      debt_loan_id: debtLoanId,
      amount,
      note: note || null,
      status: "pending",
      confirm_token: confirmToken,
      submitted_by: userName,
      payment_date: new Date().toISOString(),
    })

    // Create loan_transaction record
    try {
      await pb.collection("loan_transactions").create({
        debt_loan_id: debtLoanId,
        amount_paid: amount,
        payment_date: new Date().toISOString(),
        note: note || null,
        status: "pending",
        confirm_token: confirmToken,
        submitted_by: userName,
      })
    } catch (e) {
      console.error("loan_transactions create failed (non-critical):", e)
    }

    // Fetch creator email
    const creatorRecord = await pb.collection("users").getOne(entry.user_id)
    const creatorEmail = creatorRecord.email

    if (!creatorEmail) {
      return NextResponse.json({ success: true, paymentId: payment.id, warning: "No creator email found" })
    }

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")
    const confirmUrl = `${appUrl}/api/debt-loan-payment/confirm?token=${confirmToken}&action=confirm`
    const rejectUrl = `${appUrl}/api/debt-loan-payment/reject?token=${confirmToken}`

    const { subject, html } = paymentConfirmationEmail({
      payerName: userName,
      amount,
      note,
      originalAmount: entry.amount,
      remainingDue,
      confirmUrl,
      rejectUrl,
    })

    await sendMail({ to: creatorEmail, subject, html })

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      emailSentTo: creatorEmail,
    })
  } catch (e: any) {
    console.error("Payment submit error:", e)
    return NextResponse.json({ error: e.message ?? "Failed" }, { status: 500 })
  }
}
