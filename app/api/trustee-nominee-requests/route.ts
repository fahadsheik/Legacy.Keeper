import { NextRequest, NextResponse } from "next/server"
import { getPocketBase } from "@/lib/pocketbase/client"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userEmail = searchParams.get("userEmail")
    if (!userEmail) {
      return NextResponse.json({ error: "Missing userEmail parameter" }, { status: 400 })
    }
    const pb = getPocketBase()

    // Find user by email
    const users = await pb.collection("users").getFullList({
      filter: `email = "${userEmail}"`,
    })
    if (!users.length) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }
    const user = users[0]

    // Fetch nominees for this user
    const nominees = await pb.collection("nominees").getFullList({
      filter: `user_id = "${user.id}"`,
    })

    return NextResponse.json({ nominees })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
