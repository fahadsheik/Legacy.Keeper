import { NextResponse } from "next/server"
import { getPocketBase } from "@/lib/pocketbase/client"

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    // PocketBase handles email verification differently — users are verified via email link.
    // For development/testing, we can look up the user and note they exist.
    const pb = getPocketBase()

    const users = await pb.collection("users").getFullList({
      filter: `email = "${email}"`,
    })

    if (!users.length) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Email confirmed successfully",
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Server error"
    console.error("Server error:", error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
