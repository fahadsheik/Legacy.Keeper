import { getPocketBase } from "@/lib/pocketbase/client"
import { getUser } from "@/lib/pocketbase/auth"
import type { Tables } from "@/lib/pocketbase/types"

export async function getUserProfile(): Promise<Tables<"users"> | null> {
  const user = getUser()
  if (!user) return null

  try {
    const pb = getPocketBase()
    const data = await pb.collection("users").getOne(user.id)
    return data as unknown as Tables<"users">
  } catch {
    return null
  }
}

export async function updateUserProfile(updates: Partial<Tables<"users">>): Promise<boolean> {
  const user = getUser()
  if (!user) return false

  try {
    const pb = getPocketBase()
    await pb.collection("users").update(user.id, {
      ...updates,
      updated_at: new Date().toISOString(),
    })
    return true
  } catch {
    return false
  }
}
