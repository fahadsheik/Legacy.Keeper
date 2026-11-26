import { getPocketBase } from './client'

export interface AuthUser {
  id: string
  email: string
  name?: string
  [key: string]: unknown
}

export interface AuthSession {
  user: AuthUser
  access_token: string
}

export interface AuthResult {
  success: boolean
  user?: AuthUser
  session?: AuthSession
  error?: string
  rawRecord?: Record<string, unknown>
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  try {
    const pb = getPocketBase()
    const authData = await pb.collection('users').authWithPassword(email, password)
    const user = authData.record as unknown as AuthUser
    return {
      success: true,
      user,
      rawRecord: authData.record as unknown as Record<string, unknown>,
      session: {
        user,
        access_token: pb.authStore.token,
      },
    }
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Sign in failed'
    return { success: false, error: message }
  }
}

export async function signUp(
  email: string,
  password: string,
  name: string,
  extra?: Record<string, unknown>
): Promise<AuthResult> {
  try {
    const pb = getPocketBase()
    await pb.collection('users').create({
      email,
      password,
      passwordConfirm: password,
      name,
      ...extra,
    })
    return signIn(email, password)
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Sign up failed'
    return { success: false, error: message }
  }
}

export async function signOut(): Promise<void> {
  const pb = getPocketBase()
  pb.authStore.clear()
}

/**
 * Get the authenticated user from the pb_auth cookie.
 * Use this in server actions, API routes, and server components.
 */
export async function getUserFromCookie(): Promise<AuthUser | null> {
  try {
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const cookieValue = cookieStore.get('pb_auth')?.value
    if (!cookieValue) return null
    const parsed = JSON.parse(cookieValue)
    if (parsed?.record?.id) return parsed.record as AuthUser
  } catch {
    return null
  }
  return null
}

/**
 * Get the authenticated user on the client side.
 * Restores auth from the browser cookie into the PocketBase singleton if needed.
 * On the server, use getUserFromCookie() instead.
 */
export function getUser(): AuthUser | null {
  if (typeof window === 'undefined') return null

  const pb = getPocketBase()
  if (!pb.authStore.isValid || !pb.authStore.model) {
    try {
      const match = document.cookie.match(/(?:^|;\s*)pb_auth=([^;]*)/)
      if (match) {
        const parsed = JSON.parse(decodeURIComponent(match[1]))
        if (parsed?.token && parsed?.record) {
          pb.authStore.save(parsed.token, parsed.record)
          return pb.authStore.model as unknown as AuthUser
        }
      }
    } catch {
      return null
    }
    return null
  }
  return pb.authStore.model as unknown as AuthUser
}

export function getSession(): AuthSession | null {
  const pb = getPocketBase()
  if (!pb.authStore.isValid || !pb.authStore.model) return null
  const user = pb.authStore.model as unknown as AuthUser
  return {
    user,
    access_token: pb.authStore.token,
  }
}
