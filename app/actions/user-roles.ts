import { cookies } from "next/headers"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"

export const dynamic = 'force-dynamic'

export async function getUserRoles(userId: string): Promise<string[]> {
  try {
    const pb = await getAuthenticatedPocketBase()

    // Fetch user_roles with expanded role relation
    const userRoles = await pb
      .collection("user_roles")
      .getFullList({ filter: `user_id = "${userId}"`, expand: "role_id" })

    return userRoles
      .map((item: any) => item.expand?.role_id?.name)
      .filter(Boolean)
  } catch (error) {
    console.error('Error fetching user roles:', error)
    return []
  }
}

export async function getCurrentRoleFromSession() {
  try {
    const cookieStore = await cookies()
    const currentRoleCookie = await cookieStore.get('currentRole')
    console.log('[Debug] Current role cookie:', currentRoleCookie?.value)

    if (!currentRoleCookie?.value) {
      console.log('[Debug] No role cookie found, defaulting to null')
      return null
    }

    const role = JSON.parse(decodeURIComponent(currentRoleCookie.value))
    console.log('[Debug] Parsed role from cookie:', role)
    return role
  } catch (error) {
    console.error('[Debug] Error reading role from session:', error)
    return null
  }
}
