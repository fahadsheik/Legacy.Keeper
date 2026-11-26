import { NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

export const dynamic = 'force-dynamic'

export async function POST() {
  try {
    const user = await getUserFromCookie()

    if (!user) {
      return NextResponse.json({ error: "User not authenticated" }, { status: 401 })
    }

    const pb = await getAuthenticatedPocketBase()

    // Check if user profile already exists
    let existingProfile = null
    try {
      existingProfile = await pb.collection('users').getOne(user.id)
    } catch { /* not found */ }

    if (existingProfile) {
      return NextResponse.json({
        success: true,
        message: "User profile already exists",
        profileCreated: false,
      })
    }

    // Create user profile
    await pb.collection('users').create({
      id: user.id,
      name: user.name ?? user.email?.split('@')[0] ?? 'User',
      email: user.email ?? '',
    })

    // Assign default 'user' role if not already assigned
    try {
      const roles = await pb.collection('roles').getFullList({ filter: 'name = "user"' })
      if (roles.length > 0) {
        const existing = await pb.collection('user_roles').getFullList({
          filter: `user_id = "${user.id}" && role_id = "${roles[0].id}"`,
        })
        if (existing.length === 0) {
          await pb.collection('user_roles').create({
            user_id: user.id,
            role_id: roles[0].id,
          })
        }
      }
    } catch (roleError) {
      console.warn("Warning: Could not assign default role:", roleError)
    }

    return NextResponse.json({
      success: true,
      message: "User profile created successfully",
      profileCreated: true,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error'
    console.error("Server error:", error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
