import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

// Mark this route as dynamic
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, amount, comment, transaction_type, details, attachment, recipient_email } = body

    if (!title) return NextResponse.json({ error: "Title is required" }, { status: 400 })
    if (!amount || isNaN(Number(amount))) return NextResponse.json({ error: "Valid amount is required" }, { status: 400 })
    if (!recipient_email) return NextResponse.json({ error: "Recipient email is required" }, { status: 400 })

    const user = await getUserFromCookie()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const pb = await getAuthenticatedPocketBase()

    // Look up recipient by email
    const recipients = await pb.collection("users").getFullList({
      filter: `email = "${recipient_email.trim()}"`,
    })

    if (!recipients.length) {
      return NextResponse.json({
        error: "Recipient not found",
        message: "The email address you entered is not registered in our system.",
      }, { status: 404 })
    }

    const recipient = recipients[0]

    await pb.collection("requests").create({
      user_id: user.id,
      recipient_id: recipient.id,
      title,
      amount: Number(amount),
      comment: comment || null,
      status: "pending",
      transaction_type: transaction_type || null,
      details: details || null,
      attachment_url: attachment || null,
      date: new Date().toISOString().slice(0, 10),
    })

    return NextResponse.json({ success: true })
  } catch (e: any) {
    console.error("[Create Request] Server error:", e)
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 })
  }
}
