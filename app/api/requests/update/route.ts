// Mark this route as dynamic
export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromCookie()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const { id, title, amount, comment, transactionType, details, attachment } = body
    if (!id) {
      return NextResponse.json({ error: "Request ID is required" }, { status: 400 })
    }
    const pb = await getAuthenticatedPocketBase()
    await pb.collection("requests").update(id, {
      title,
      amount: Number(amount),
      comment,
      transaction_type: transactionType,
      details,
      attachment_url: attachment || null,
    })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 })
  }
}
