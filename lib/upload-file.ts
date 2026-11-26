/**
 * Uploads a file to PocketBase via the /api/storage/upload route.
 * Returns the public URL of the stored file, or throws on error.
 */
export async function uploadFileToPocketBase(file: File): Promise<string> {
  const body = new FormData()
  body.append("file", file, file.name)

  const res = await fetch("/api/storage/upload", { method: "POST", body })
  const json = await res.json()

  if (!res.ok || !json.url) {
    throw new Error(json.error ?? "File upload failed")
  }

  return json.url as string
}
