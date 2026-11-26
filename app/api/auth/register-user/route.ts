import { NextResponse } from "next/server"
import { getPocketBase } from "@/lib/pocketbase/client"
import { cookies } from "next/headers"

export async function POST(request: Request) {
  try {
    const { email, password, name, phone, dob, gender } = await request.json()

    const pb = getPocketBase()

    // Check for duplicate email before attempting to create
    try {
      const existing = await pb.collection("users").getList(1, 1, { filter: `email = "${email}"` })
      if (existing.totalItems > 0) {
        return NextResponse.json({ error: "An account with this email already exists." }, { status: 400 })
      }
    } catch {
      // If the check fails, let the create attempt proceed and catch the error there
    }

    // Create the user
    const newUser = await pb.collection('users').create({
      email,
      password,
      passwordConfirm: password,
      name,
      phone,
      dob,
      gender,
    })

    // Initialize trial expiry: 14 days from now
    const trialExpiry = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    
    // Update user record with trial expiry
    try {
      await pb.collection('users').update(newUser.id, {
        trial_expiry: trialExpiry.toISOString(),
      })
    } catch (error) {
      // Log error but don't fail registration
      console.error('Failed to set trial expiry:', error)
    }

    // Sign in to get a valid auth token
    await pb.collection('users').authWithPassword(email, password)

    // Assign default 'user' role
    try {
      const roles = await pb.collection('roles').getFullList({ filter: 'name = "user"' })
      if (roles.length > 0) {
        await pb.collection('user_roles').create({
          user_id: pb.authStore.model?.id,
          role_id: roles[0].id,
        })
      }
    } catch {
      // Role assignment is non-critical
    }

    // Set pb_auth cookie so middleware recognises the session
    const cookieStore = await cookies()
    const pbAuthCookieValue = JSON.stringify({
      token: pb.authStore.token,
      record: pb.authStore.model,
    })
    cookieStore.set('pb_auth', pbAuthCookieValue, {
      path: '/',
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
    })

    return NextResponse.json({ success: true, userId: pb.authStore.model?.id })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Registration failed'
    console.error("Registration error:", error)
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
