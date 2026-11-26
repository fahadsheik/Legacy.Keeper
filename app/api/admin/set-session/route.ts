import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const { token, record } = await request.json()
    if (!token || !record) {
      return NextResponse.json({ error: "Missing token or record" }, { status: 400 })
    }

    // Verify this user actually has an active admin role
    const pb = await getAuthenticatedPocketBase()
    const roles = await pb.collection("admin_user_roles").getFullList({
      filter: `user_id = "${record.id}" && status = "active"`,
    })

    if (roles.length === 0) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const cookieStore = await cookies()
    cookieStore.set("pb_auth", JSON.stringify({ token, record }), {
      path: "/",
      maxAge: 604800, // 7 days
      httpOnly: false,
      secure: false,
      sameSite: "lax",
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[admin/set-session]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
