import { NextResponse } from "next/server"
import { getPocketBase } from "@/lib/pocketbase/client"

export async function POST(request: Request) {
  try {
    const requestData = await request.json()
    const { userId, userData } = requestData

    const pb = getPocketBase()

    // Insert the user profile record
    await pb.collection('users').update(userId, {
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      dob: userData.dob,
      gender: userData.gender,
    })

    // Assign default 'user' role
    try {
      const roles = await pb.collection('roles').getFullList({ filter: 'name = "user"' })
      if (roles.length > 0) {
        await pb.collection('user_roles').create({
          user_id: userId,
          role_id: roles[0].id,
        })
      }
    } catch (roleError) {
      console.warn("Warning: Could not assign default role:", roleError)
    }

    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error'
    console.error("Server error:", error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
