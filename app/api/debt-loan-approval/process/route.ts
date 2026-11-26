import { NextResponse } from "next/server"
import PocketBase from "pocketbase"

export async function POST(request: Request) {
  try {
    const { token, action } = await request.json()

    if (!token || (action !== "approve" && action !== "reject")) {
      return NextResponse.json({ error: "invalid_params" }, { status: 400 })
    }

    const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090")

    const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
    const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD
    if (adminEmail && adminPassword) {
      await pb.collection("_superusers").authWithPassword(adminEmail, adminPassword)
    }

    let record: any
    try {
      record = await pb.collection("debts_loans").getFirstListItem(
        `approval_token = "${token.replace(/"/g, "")}"`
      )
    } catch (e: any) {
      if (e?.status === 404) {
        return NextResponse.json({ error: "invalid_token" }, { status: 404 })
      }
      throw e
    }

    if (record.approval_status === "approved" || record.approval_status === "rejected") {
      return NextResponse.json({ error: "already_responded" }, { status: 409 })
    }

    const updateData =
      action === "approve"
        ? { approval_status: "approved", is_locked: true }
        : { approval_status: "rejected", is_locked: false }

    const updated = await pb.collection("debts_loans").update(record.id, updateData)

    return NextResponse.json({
      success: true,
      person: updated.person,
      amount: updated.amount,
      approvalStatus: updated.approval_status,
    })
  } catch (e: any) {
    console.error("Debt loan process error:", e)
    return NextResponse.json({ error: "server_error", message: e.message }, { status: 500 })
  }
}
