import { NextResponse } from "next/server"
import PocketBase from "pocketbase"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get("token")
  const action = searchParams.get("action") // "confirm" | "reject"

  if (!token || (action !== "confirm" && action !== "reject")) {
    return htmlResponse("Invalid Link", "This payment confirmation link is invalid.", false)
  }

  try {
    const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090")
    const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
    const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD
    if (adminEmail && adminPassword) {
      await pb.collection("_superusers").authWithPassword(adminEmail, adminPassword)
    }

    // Find the payment record
    let payment: any
    try {
      payment = await pb.collection("debt_loan_payments").getFirstListItem(
        `confirm_token = "${token.replace(/"/g, "")}"`
      )
    } catch (e: any) {
      if (e?.status === 404) {
        return htmlResponse("Invalid Link", "This payment confirmation link is invalid or has already been used.", false)
      }
      throw e
    }

    if (payment.status !== "pending") {
      return htmlResponse(
        "Already Responded",
        `This payment has already been ${payment.status}.`,
        payment.status === "confirmed"
      )
    }

    if (action === "confirm") {
      // Update payment status
      await pb.collection("debt_loan_payments").update(payment.id, { status: "confirmed" })

      // Decrement amount_due on the parent entry
      const entry = await pb.collection("debts_loans").getOne(payment.debt_loan_id)
      const currentDue = entry.amount_due ?? entry.amount
      const newDue = Math.max(0, currentDue - payment.amount)
      await pb.collection("debts_loans").update(payment.debt_loan_id, {
        amount_due: newDue,
        status: newDue <= 0 ? "Completed" : entry.status,
      })

      // Update matching loan_transaction if exists
      try {
        const txn = await pb.collection("loan_transactions").getFirstListItem(
          `confirm_token = "${token.replace(/"/g, "")}"`
        )
        await pb.collection("loan_transactions").update(txn.id, { status: "confirmed" })
      } catch { /* non-critical */ }

      return htmlResponse(
        "Payment Confirmed",
        `You have confirmed receipt of ₹${Number(payment.amount).toLocaleString("en-IN")}. The remaining balance has been updated.`,
        true
      )
    } else {
      await pb.collection("debt_loan_payments").update(payment.id, { status: "rejected" })

      // Update matching loan_transaction if exists
      try {
        const txn = await pb.collection("loan_transactions").getFirstListItem(
          `confirm_token = "${token.replace(/"/g, "")}"`
        )
        await pb.collection("loan_transactions").update(txn.id, { status: "rejected" })
      } catch { /* non-critical */ }

      return htmlResponse(
        "Payment Rejected",
        "You have indicated that this payment was not received. The borrower has been notified.",
        false
      )
    }
  } catch (e: any) {
    console.error("Payment confirm error:", e)
    return htmlResponse("Error", "An unexpected error occurred. Please try again.", false)
  }
}

function htmlResponse(title: string, message: string, success: boolean) {
  const icon = success ? "✅" : title === "Already Responded" ? "⚠️" : title === "Payment Rejected" ? "❌" : "⚠️"
  const color = success ? "#059669" : "#dc2626"

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — Legacy Keeper</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f3f4f6; margin: 0; padding: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
    .card { background: white; border-radius: 16px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); padding: 48px 40px; max-width: 440px; width: 100%; text-align: center; margin: 24px; }
    .icon { font-size: 48px; margin-bottom: 16px; }
    h1 { color: #111827; font-size: 22px; margin: 0 0 12px; }
    p { color: #6b7280; font-size: 15px; line-height: 1.6; margin: 0 0 24px; }
    a { display: inline-block; padding: 12px 28px; background: #0a2642; color: white; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">${icon}</div>
    <h1 style="color:${color}">${title}</h1>
    <p>${message}</p>
    <a href="/">Back to Home</a>
  </div>
</body>
</html>`

  return new Response(html, {
    headers: { "Content-Type": "text/html" },
  })
}
