import { NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const message = await pb.collection("special_messages").getOne(params.id)

    return NextResponse.json({
      success: true,
      message: {
        id: message.id,
        recipient_type: message.recipient_type,
        delivery_trigger: message.delivery_trigger,
        nominee_ids: message.nominee_ids,
        external_emails: message.external_emails,
        custom_emails: message.custom_emails,
        nominee_ids_parsed: message.nominee_ids ? JSON.parse(message.nominee_ids) : null,
        external_emails_parsed: message.external_emails ? JSON.parse(message.external_emails) : null,
        custom_emails_parsed: message.custom_emails ? JSON.parse(message.custom_emails) : null,
      },
    })
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e.message },
      { status: 500 }
    )
  }
}
