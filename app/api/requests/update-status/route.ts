// Mark this route as dynamic
export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from "next/server"
import { getPocketBase } from "@/lib/pocketbase/client"
import { getSession } from "@/lib/pocketbase/auth"

export async function POST(req: NextRequest) {
  console.log("[Update Status] API route hit")
  try {
    const body = await req.json()
    const { request_id, status } = body
    console.log("[Update Status] Incoming payload:", body)

    if (!request_id || !["pending", "approved", "rejected"].includes(status)) {
      console.error("[Update Status] Invalid input", { request_id, status })
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }

    const session = getSession()
    if (!session) {
      console.error("[Update Status] Session error")
      return NextResponse.json({ error: "Authentication error" }, { status: 401 })
    }
    console.log("[Update Status] Current user session:", session.user.id)

    const pb = getPocketBase()

    let existingRequest: Record<string, unknown>
    try {
      existingRequest = await pb.collection("requests").getOne(request_id)
    } catch {
      console.error("[Update Status] Error fetching request")
      return NextResponse.json({ error: "Request not found" }, { status: 404 })
    }

    console.log("[Update Status] Current request state:", existingRequest)

    if (existingRequest.recipient_id !== session.user.id) {
      console.error("[Update Status] Unauthorized: User is not the recipient")
      return NextResponse.json({ error: "Unauthorized: Only the recipient can update the status" }, { status: 403 })
    }

    const updatedRequest = await pb.collection("requests").update(request_id, { status })

    console.log("[Update Status] Success - Updated request:", updatedRequest)
    return NextResponse.json({ success: true, data: updatedRequest })
  } catch (e) {
    console.error("[Update Status] Unexpected server error:", e)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
