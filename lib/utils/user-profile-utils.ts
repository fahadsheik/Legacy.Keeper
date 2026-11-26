import { getPocketBase } from "@/lib/pocketbase/client"
import { getUser } from "@/lib/pocketbase/auth"

/**
 * Ensures a user profile exists in the users collection
 */
export async function ensureUserProfile(userId: string, userMetadata?: any) {
  try {
    const pb = getPocketBase()

    // Check if user profile already exists
    try {
      await pb.collection("users").getOne(userId)
      return { success: true, created: false }
    } catch (e: any) {
      if (e?.status !== 404) {
        console.error("Error checking user profile:", e)
        throw new Error("Failed to check user profile")
      }
    }

    // Get user data if metadata not provided
    let userData = userMetadata
    if (!userData) {
      throw new Error("User not found in auth system")
    }

    // Create user profile
    await pb.collection("users").create({
      id: userId,
      name: userData.user_metadata?.name || userData.email?.split('@')[0] || 'User',
      email: userData.email || '',
      phone: userData.user_metadata?.phone || null,
      dob: userData.user_metadata?.dob || null,
      gender: userData.user_metadata?.gender || null,
      government_id_url: userData.user_metadata?.government_id_url || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })

    // Assign default user role
    await assignDefaultRole(userId)

    return { success: true, created: true }
  } catch (error) {
    console.error("Error in ensureUserProfile:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    }
  }
}

/**
 * Assigns the default 'user' role to a user
 */
async function assignDefaultRole(userId: string) {
  try {
    const pb = getPocketBase()

    // Get the 'user' role
    const roles = await pb.collection("roles").getList(1, 1, { filter: 'name = "user"' })
    if (!roles.items.length) {
      console.warn("Default 'user' role not found, skipping role assignment")
      return
    }
    const userRole = roles.items[0]

    // Check if user already has this role
    const existing = await pb.collection("user_roles").getList(1, 1, {
      filter: `user_id = "${userId}" && role_id = "${userRole.id}"`
    })
    if (existing.items.length) return

    // Assign the role
    await pb.collection("user_roles").create({
      user_id: userId,
      role_id: userRole.id,
      created_at: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error in assignDefaultRole:", error)
  }
}

/**
 * Validates that a user exists and has proper profile setup
 */
export async function validateUserSetup(userId: string) {
  try {
    const user = getUser()
    if (!user || user.id !== userId) {
      return { valid: false, error: "Invalid authentication" }
    }

    const pb = getPocketBase()

    // Check profile exists
    let profile: any
    try {
      profile = await pb.collection("users").getOne(userId, { fields: "id,name,email" })
    } catch {
      return { valid: false, error: "User profile not found" }
    }

    // Check role assignment
    const roles = await pb.collection("user_roles").getList(1, 50, {
      filter: `user_id = "${userId}"`,
      expand: "role_id"
    })

    return {
      valid: true,
      profile,
      roles: roles.items.map((r: any) => r.expand?.role_id?.name).filter(Boolean)
    }
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : "Unknown error"
    }
  }
}

/**
 * Fixes common user setup issues
 */
export async function fixUserSetup(userId: string) {
  try {
    const profileResult = await ensureUserProfile(userId)
    if (!profileResult.success) {
      return { success: false, error: profileResult.error }
    }

    const validation = await validateUserSetup(userId)
    if (!validation.valid) {
      return { success: false, error: validation.error }
    }

    return {
      success: true,
      message: "User setup validated and fixed",
      profileCreated: profileResult.created
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    }
  }
}

/**
 * Middleware function to ensure user profile exists before operations
 */
export async function withUserProfile<T>(
  userId: string,
  operation: () => Promise<T>
): Promise<T> {
  const profileResult = await ensureUserProfile(userId)
  if (!profileResult.success) {
    throw new Error(`User profile setup failed: ${profileResult.error}`)
  }

  return await operation()
}
