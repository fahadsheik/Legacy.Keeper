import { NextResponse } from "next/server"
import PocketBase from "pocketbase"

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL || "http://127.0.0.1:8090")
    
    // Authenticate as admin to read the message
    await pb.admins.authWithPassword(
      process.env.POCKETBASE_ADMIN_EMAIL || "",
      process.env.POCKETBASE_ADMIN_PASSWORD || ""
    )

    const message = await pb.collection("special_messages").getOne(params.id, {
      expand: "sender_id",
    })

    // Only allow viewing delivered messages
    if (!message.is_delivered) {
      return NextResponse.json(
        { success: false, error: "This message has not been delivered yet" },
        { status: 403 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        id: message.id,
        message: message.message,
        attachment_url: message.attachment_url,
        voice_note_url: message.voice_note_url,
        collectionId: message.collectionId,
        created: message.created,
        delivered_at: message.delivered_at,
        sender: message.expand?.sender_id || { name: "A Legacy Keeper user" },
      },
    })
  } catch (e: any) {
    console.error("Error fetching public message:", e)
    return NextResponse.json(
      { success: false, error: "Message not found or access denied" },
      { status: 404 }
    )
  }
}
