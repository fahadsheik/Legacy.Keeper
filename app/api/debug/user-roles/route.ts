import { NextResponse } from "next/server"
import { getPocketBase } from "@/lib/pocketbase/client"
import { getSession } from "@/lib/pocketbase/auth"

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = getSession()
    if (!session) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const pb = getPocketBase()
    const roles = await pb.collection("user_roles").getFullList({
      filter: `user_id = "${session.user.id}"`,
    })

    return NextResponse.json({ roles })
  } catch (error) {
    console.error("Error in debug user roles route:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
