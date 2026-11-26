import { NextResponse } from "next/server"
import PocketBase from "pocketbase"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get("token")

  if (!token) {
    return NextResponse.json({ error: "missing_token" }, { status: 400 })
  }

  try {
    const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090")

    // Authenticate as admin
    const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
    const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD
    if (adminEmail && adminPassword) {
      await pb.collection("_superusers").authWithPassword(adminEmail, adminPassword)
    }

    const record = await pb.collection("debts_loans").getFirstListItem(
      `approval_token = "${token.replace(/"/g, "")}"`
    )

    return NextResponse.json({
      success: true,
      data: {
        id: record.id,
        person: record.person,
        person_email: record.person_email,
        amount: record.amount,
        interest: record.interest ?? null,
        transaction_type: record.transaction_type,
        start_date: record.start_date,
        purpose: record.purpose ?? null,
        approval_status: record.approval_status,
      },
    })
  } catch (e: any) {
    if (e?.status === 404) {
      return NextResponse.json({ error: "invalid_token" }, { status: 404 })
    }
    console.error("Debt loan lookup error:", e)
    return NextResponse.json({ error: "server_error", message: e.message }, { status: 500 })
  }
}
