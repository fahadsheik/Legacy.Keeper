import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const { trusteeUserId } = await request.json()
    if (!trusteeUserId) {
      return NextResponse.json({ error: "Missing trusteeUserId" }, { status: 400 })
    }

    const pb = await getAuthenticatedPocketBase()

    const unread = await pb.collection("notifications").getFullList({
      filter: `user_id = "${trusteeUserId}" && is_read = false`,
    })

    await Promise.all(unread.map((n: any) => pb.collection("notifications").update(n.id, { is_read: true })))

    return NextResponse.json({ success: true, marked: unread.length })
  } catch (error) {
    console.error("[trustee-notifications/mark-read] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
