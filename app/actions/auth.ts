"use server"

import { signUp } from "@/lib/pocketbase/auth"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"

export const dynamic = 'force-dynamic'

export async function registerUser(prevState: { error: string | null }, formData: FormData) {
  try {
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const name = formData.get("name") as string
    const phone = formData.get("phone") as string
    const dob = formData.get("dob") as string
    const gender = formData.get("gender") as string

    // Create user in PocketBase and sign in
    const result = await signUp(email, password, name, { phone, dob, gender })

    if (!result.success || !result.user) {
      return { error: result.error ?? 'Registration failed' }
    }

    // Assign default 'user' role
    try {
      const pb = await getAuthenticatedPocketBase()
      const roles = await pb.collection('roles').getFullList({ filter: 'name = "user"' })
      if (roles.length > 0) {
        await pb.collection('user_roles').create({
          user_id: result.user.id,
          role_id: roles[0].id,
        })
      }
    } catch (roleError) {
      console.warn("Warning: Could not assign default role:", roleError)
    }

    // Set pb_auth cookie so middleware recognises the session
    const pb = await getAuthenticatedPocketBase()
    const cookieStore = await cookies()
    const pbAuthValue = pb.authStore.exportToCookie({ httpOnly: false, secure: false, sameSite: 'Lax', path: '/' })
    const match = pbAuthValue.match(/pb_auth=([^;]+)/)
    if (match) {
      cookieStore.set('pb_auth', match[1], {
        path: '/',
        httpOnly: false,
        secure: false,
        sameSite: 'lax',
      })
    }

    redirect("/dashboard")
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Registration failed'
    return { error: message }
  }
}
