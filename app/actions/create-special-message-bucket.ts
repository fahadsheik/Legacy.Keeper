"use server"

/**
 * PocketBase handles file storage natively via file fields on collection records.
 * Bucket creation is not required — this is a no-op kept for backward compatibility.
 */
export async function ensureSpecialMessageBucket(): Promise<boolean> {
  return true
}
