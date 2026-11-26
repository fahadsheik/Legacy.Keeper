import { getPocketBase } from './client'

/**
 * Upload a file to a PocketBase record's file field.
 *
 * Builds a FormData payload and calls pb.collection(collection).update(recordId, formData)
 * to attach the file to the specified field on the record.
 *
 * Requirements: 5.1, 5.4
 */
export async function uploadFile(
  collection: string,
  recordId: string,
  fieldName: string,
  file: File | Blob,
  filename?: string
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    const pb = getPocketBase()
    const formData = new FormData()
    formData.append(fieldName, file, filename)

    const record = await pb.collection(collection).update(recordId, formData)

    const fileValue = record[fieldName]
    const storedFilename = Array.isArray(fileValue) ? fileValue[0] : fileValue

    if (!storedFilename) {
      return { success: true }
    }

    const url = pb.files.getUrl(record, storedFilename as string)
    return { success: true, url }
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'File upload failed'
    return { success: false, error: message }
  }
}

/**
 * Get the public URL for a file stored on a PocketBase record.
 *
 * Returns null when filename is empty or null (Requirement 5.4).
 *
 * Requirements: 5.2, 5.4
 */
export function getFileUrl(
  record: Record<string, unknown>,
  filename: string | null | undefined
): string | null {
  if (!filename) return null

  const pb = getPocketBase()
  return pb.files.getUrl(record, filename)
}
