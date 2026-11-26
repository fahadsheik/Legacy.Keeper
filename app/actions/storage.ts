"use server"

/**
 * PocketBase handles file storage natively via file fields on collection records.
 * There are no buckets to set up — this action is a no-op kept for backward compatibility.
 */
export async function setupStorage(): Promise<{ success: boolean; error?: string }> {
  // PocketBase manages file storage automatically through collection file fields.
  // No bucket creation or policy setup is required.
  return { success: true }
}
