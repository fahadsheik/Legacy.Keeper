import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

const MAX_SIZE = 10 * 1024 * 1024 // 10 MB
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png"]

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromCookie()
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 })

    const formData = await req.formData()
    const file = formData.get("file") as File | null

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 })
    if (file.size > MAX_SIZE) return NextResponse.json({ error: "File exceeds 10 MB limit" }, { status: 400 })
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "Only PDF, JPG, and PNG files are allowed" }, { status: 400 })
    }

    const pb = await getAuthenticatedPocketBase()

    // Create a record in user_files collection with the file attached
    const uploadData = new FormData()
    uploadData.append("user_id", user.id)
    uploadData.append("file", file, file.name)

    const record = await pb.collection("user_files").create(uploadData)

    const rawFile = record.file
    const filename = Array.isArray(rawFile) ? rawFile[0] : rawFile

    if (!filename) {
      return NextResponse.json({ error: "File upload failed — no filename returned" }, { status: 500 })
    }

    const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
    const url = `${pbUrl}/api/files/${record.collectionId}/${record.id}/${encodeURIComponent(filename)}`

    return NextResponse.json({ success: true, url })
  } catch (e: any) {
    console.error("[upload] error:", e)
    return NextResponse.json({ error: e.message ?? "Upload failed" }, { status: 500 })
  }
}
