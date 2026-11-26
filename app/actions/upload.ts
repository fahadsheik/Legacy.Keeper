"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { uploadFile as pbUploadFile, getFileUrl } from "@/lib/pocketbase/storage"
import { revalidatePath } from "next/cache"

/**
 * Upload a file to a PocketBase record's file field.
 *
 * collection  — PocketBase collection name (e.g. "transactions")
 * recordId    — ID of the record to attach the file to
 * fieldName   — name of the file field on the record
 * fileContent — raw file bytes
 * filename    — original filename (used as the stored name)
 * contentType — MIME type of the file
 */
export async function uploadFile(
  collection: string,
  recordId: string,
  fieldName: string,
  fileContent: ArrayBuffer,
  filename: string,
  contentType: string,
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    if (!collection || !recordId || !fieldName) {
      return { success: false, error: "Missing collection, record ID, or field name" }
    }

    const blob = new Blob([fileContent], { type: contentType })
    const file = new File([blob], filename, { type: contentType })

    const result = await pbUploadFile(collection, recordId, fieldName, file, filename)

    if (!result.success) {
      return result
    }

    // Revalidate paths that may display uploaded files
    revalidatePath("/dashboard/transactions")
    revalidatePath("/dashboard/insurance")
    revalidatePath("/dashboard/business-plans")
    revalidatePath("/dashboard/health-records")

    return result
  } catch (error: any) {
    console.error("Server upload error:", error)
    return { success: false, error: error.message || "Unknown error occurred during upload" }
  }
}

/** Update user's government ID file on the users collection record. */
export async function updateUserGovernmentId(
  userId: string,
  fileContent: ArrayBuffer,
  filename: string,
  contentType: string,
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    if (!userId) {
      return { success: false, error: "User ID is required" }
    }

    const blob = new Blob([fileContent], { type: contentType })
    const file = new File([blob], filename, { type: contentType })

    return await pbUploadFile("users", userId, "government_id_url", file, filename)
  } catch (error: any) {
    return { success: false, error: error.message || "Unknown error occurred" }
  }
}

/** Update a transaction's attachment file. */
export async function updateTransactionAttachment(
  transactionId: string | undefined,
  fileContent: ArrayBuffer | null,
  filename: string = "",
  contentType: string = "",
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    if (!transactionId) return { success: false, error: "Transaction ID is required" }

    if (!fileContent) {
      // Clear the attachment by updating with an empty value
      const pb = await getAuthenticatedPocketBase()
      await pb.collection("transactions").update(transactionId, { attachment_url: null })
      return { success: true }
    }

    const blob = new Blob([fileContent], { type: contentType })
    const file = new File([blob], filename, { type: contentType })

    return await pbUploadFile("transactions", transactionId, "attachment_url", file, filename)
  } catch (error: any) {
    return { success: false, error: error.message || "Unknown error occurred" }
  }
}
