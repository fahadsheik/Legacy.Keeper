import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

// Mark this route as dynamic
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { request_id, status } = body

    if (!request_id || !["pending", "approved", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }

    const user = await getUserFromCookie()
    if (!user) {
      return NextResponse.json({ error: "Authentication error" }, { status: 401 })
    }

    const pb = await getAuthenticatedPocketBase()

    let existingRequest: Record<string, unknown>
    try {
      existingRequest = await pb.collection("requests").getOne(request_id)
    } catch {
      return NextResponse.json({ error: "Request not found" }, { status: 404 })
    }

    if (existingRequest.recipient_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized: Only the recipient can update the status" }, { status: 403 })
    }

    const updatedRequest = await pb.collection("requests").update(request_id, { status })
    return NextResponse.json({ success: true, data: updatedRequest })
  } catch (e: any) {
    console.error("[Update Status] Unexpected server error:", e)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
