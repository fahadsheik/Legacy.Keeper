import { NextResponse } from "next/server"
import { getPocketBase } from "@/lib/pocketbase/client"

export async function POST(request: Request) {
  try {
    const { email, password, name, phone, dob, gender } = await request.json()

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Email, password, and name are required" }, { status: 400 })
    }

    const pb = getPocketBase()

    const user = await pb.collection("users").create({
      email,
      password,
      passwordConfirm: password,
      name,
      phone,
      dob,
      gender,
    })

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      }
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Server error"
    console.error("Server error:", error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
