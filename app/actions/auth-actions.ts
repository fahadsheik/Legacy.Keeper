"use server"

import { signIn, signOut } from "@/lib/pocketbase/auth"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"

export async function loginUser(email: string, password: string) {
  const result = await signIn(email, password)

  if (!result.success || !result.user || !result.session) {
    return { success: false, error: result.error ?? 'Login failed' }
  }

  // Build the pb_auth cookie value from the token returned by signIn.
  // The middleware loads it via pb.authStore.loadFromCookie(`pb_auth=<value>`)
  // PocketBase expects the cookie value to be a JSON string: { token, record }
  const cookieStore = await cookies()
  const pbAuthCookieValue = JSON.stringify({
    token: result.session.access_token,
    record: result.rawRecord ?? result.user,
  })

  cookieStore.set('pb_auth', pbAuthCookieValue, {
    path: '/',
    // No maxAge/expires = session cookie — cleared when browser tab closes
    httpOnly: false,
    secure: false,
    sameSite: 'lax',
  })

  return { success: true, user: result.user }
}

export async function logoutUser() {
  try {
    await signOut()
  } catch {}

  const cookieStore = await cookies()
  cookieStore.delete('pb_auth')
  cookieStore.delete('current_role')

  redirect('/')
}
