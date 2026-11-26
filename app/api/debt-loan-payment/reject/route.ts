import { NextResponse } from "next/server"
import PocketBase from "pocketbase"

// GET — show the reject form
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get("token")

  if (!token) {
    return htmlPage("Invalid Link", "This link is invalid.", false)
  }

  // Verify token exists before showing form
  try {
    const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090")
    const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
    const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD
    if (adminEmail && adminPassword) {
      await pb.collection("_superusers").authWithPassword(adminEmail, adminPassword)
    }
    const payment = await pb.collection("debt_loan_payments").getFirstListItem(
      `confirm_token = "${token.replace(/"/g, "")}"`
    )
    if (payment.status !== "pending") {
      return htmlPage("Already Responded", `This payment has already been ${payment.status}.`, false)
    }
  } catch (e: any) {
    if (e?.status === 404) return htmlPage("Invalid Link", "This link is invalid or has already been used.", false)
    return htmlPage("Error", "An unexpected error occurred.", false)
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reject Payment — Legacy Keeper</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f3f4f6; margin: 0; padding: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
    .card { background: white; border-radius: 16px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); padding: 40px 36px; max-width: 460px; width: 100%; margin: 24px; }
    .icon { font-size: 40px; margin-bottom: 12px; }
    h1 { color: #111827; font-size: 20px; margin: 0 0 8px; }
    p { color: #6b7280; font-size: 14px; line-height: 1.6; margin: 0 0 20px; }
    label { display: block; font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 6px; }
    textarea { width: 100%; border: 1px solid #d1d5db; border-radius: 8px; padding: 10px 12px; font-size: 14px; font-family: inherit; resize: vertical; min-height: 100px; outline: none; }
    textarea:focus { border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
    .btn { display: block; width: 100%; padding: 12px; background: #dc2626; color: white; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; margin-top: 16px; }
    .btn:hover { background: #b91c1c; }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .error { color: #dc2626; font-size: 13px; margin-top: 6px; display: none; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">❌</div>
    <h1>Reject Payment</h1>
    <p>Please provide a reason for rejecting this payment. The borrower will be notified.</p>
    <form method="POST" action="${appUrl}/api/debt-loan-payment/reject" onsubmit="return validate()">
      <input type="hidden" name="token" value="${token}" />
      <label for="remarks">Reason for rejection <span style="color:#dc2626">*</span></label>
      <textarea id="remarks" name="remarks" placeholder="e.g. I have not received this payment yet." required minlength="5"></textarea>
      <p id="err" class="error">Please enter a reason (minimum 5 characters).</p>
      <button type="submit" class="btn" id="submitBtn">Submit Rejection</button>
    </form>
  </div>
  <script>
    function validate() {
      const val = document.getElementById('remarks').value.trim();
      if (val.length < 5) {
        document.getElementById('err').style.display = 'block';
        return false;
      }
      document.getElementById('submitBtn').disabled = true;
      document.getElementById('submitBtn').textContent = 'Submitting…';
      return true;
    }
  </script>
</body>
</html>`

  return new Response(html, { headers: { "Content-Type": "text/html" } })
}

// POST — process the rejection with remarks
export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const token = formData.get("token") as string
    const remarks = (formData.get("remarks") as string)?.trim()

    if (!token || !remarks || remarks.length < 5) {
      return htmlPage("Invalid Submission", "Token and remarks are required.", false)
    }

    const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090")
    const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
    const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD
    if (adminEmail && adminPassword) {
      await pb.collection("_superusers").authWithPassword(adminEmail, adminPassword)
    }

    let payment: any
    try {
      payment = await pb.collection("debt_loan_payments").getFirstListItem(
        `confirm_token = "${token.replace(/"/g, "")}"`
      )
    } catch (e: any) {
      if (e?.status === 404) return htmlPage("Invalid Link", "This link is invalid or has already been used.", false)
      throw e
    }

    if (payment.status !== "pending") {
      return htmlPage("Already Responded", `This payment has already been ${payment.status}.`, false)
    }

    await pb.collection("debt_loan_payments").update(payment.id, {
      status: "rejected",
      note: payment.note ? `${payment.note} | Rejection reason: ${remarks}` : `Rejection reason: ${remarks}`,
    })

    return htmlPage(
      "Payment Rejected",
      `You have rejected this payment. Reason recorded: "${remarks}". The borrower has been notified.`,
      false
    )
  } catch (e: any) {
    console.error("Payment reject error:", e)
    return htmlPage("Error", "An unexpected error occurred. Please try again.", false)
  }
}

function htmlPage(title: string, message: string, success: boolean) {
  const icon = success ? "✅" : title === "Already Responded" ? "⚠️" : "❌"
  const color = success ? "#059669" : title === "Already Responded" ? "#d97706" : "#dc2626"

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
    h1 { font-size: 22px; margin: 0 0 12px; }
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

  return new Response(html, { headers: { "Content-Type": "text/html" } })
}
