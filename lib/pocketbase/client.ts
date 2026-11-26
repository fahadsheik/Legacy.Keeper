import PocketBase from 'pocketbase'

const DEFAULT_URL = 'http://127.0.0.1:8090'

// Server-side: create a new instance per call to avoid session bleed between users
// Client-side: use a singleton
let clientInstance: PocketBase | null = null

export function getPocketBase(): PocketBase {
  // On the server, always return a fresh instance
  if (typeof window === 'undefined') {
    return new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL ?? DEFAULT_URL)
  }

  // On the client, reuse the singleton
  if (!clientInstance) {
    clientInstance = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL ?? DEFAULT_URL)
  }
  return clientInstance
}

/**
 * Returns a PocketBase instance authenticated as admin for server-side data fetching.
 * User identity is verified separately via getUserFromCookie().
 * Falls back to user token if admin credentials are not configured.
 */
export async function getAuthenticatedPocketBase(): Promise<PocketBase> {
  const pb = getPocketBase()
  if (typeof window !== 'undefined') return pb

  const adminEmail = process.env.POCKETBASE_ADMIN_EMAIL
  const adminPassword = process.env.POCKETBASE_ADMIN_PASSWORD

  if (adminEmail && adminPassword) {
    try {
      await pb.collection('_superusers').authWithPassword(adminEmail, adminPassword)
      return pb
    } catch (e) {
      console.error('[PocketBase] Admin auth failed, falling back to user token:', e)
    }
  }

  // Fallback: restore user token from cookie
  try {
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const cookieValue = cookieStore.get('pb_auth')?.value
    if (cookieValue) {
      const { token, record } = JSON.parse(cookieValue)
      if (token && record) pb.authStore.save(token, record)
    }
  } catch {}

  return pb
}
