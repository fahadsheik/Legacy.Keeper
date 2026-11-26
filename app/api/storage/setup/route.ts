import { NextResponse } from "next/server"

// PocketBase handles storage natively — no bucket setup needed
export async function POST() {
  return NextResponse.json({ success: true, message: "Storage is handled natively by PocketBase" })
}
