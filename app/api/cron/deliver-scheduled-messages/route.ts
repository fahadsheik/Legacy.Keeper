import { NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"

export async function GET(request: Request) {
  try {
    // Verify cron secret for security
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const pb = await getAuthenticatedPocketBase()
    const now = new Date().toISOString()

    // Find all scheduled messages that are due for delivery
    const dueMessages = await pb.collection("special_messages").getFullList({
      filter: `delivery_trigger = "scheduled" && is_delivered = false && scheduled_date <= "${now}"`,
      expand: "sender_id",
    })

    let deliveredCount = 0
    const errors: string[] = []

    for (const message of dueMessages) {
      try {
        const sender = message.expand?.sender_id
        const senderName = sender?.name || sender?.email || "A Legacy Keeper user"
        
        // Deliver the message
        await deliverScheduledMessage(message.id, senderName)
        deliveredCount++
      } catch (e: any) {
        console.error(`Failed to deliver message ${message.id}:`, e)
        errors.push(`Message ${message.id}: ${e.message}`)
      }
    }

    return NextResponse.json({
      success: true,
      deliveredCount,
      totalDue: dueMessages.length,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (e: any) {
    console.error("Error in scheduled message delivery cron:", e)
    return NextResponse.json(
      { error: e.message ?? "Failed to deliver scheduled messages" },
      { status: 500 }
    )
  }
}

async function deliverScheduledMessage(messageId: string, senderName: string) {
  const pb = await getAuthenticatedPocketBase()
  const message = await pb.collection("special_messages").getOne(messageId)

  let recipients: { email: string; isInternal: boolean; userId?: string }[] = []

  // Get recipient emails based on type
  if (message.recipient_type === "nominees") {
    const nomineeIds = JSON.parse(message.nominee_ids || "[]")
    if (nomineeIds.length > 0) {
      const nominees = await pb.collection("nominees").getFullList({
        filter: nomineeIds.map((id: string) => `id = "${id}"`).join(" || "),
      })
      
      for (const nominee of nominees) {
        try {
          const users = await pb.collection("users").getFullList({
            filter: `email = "${nominee.email}"`,
          })
          recipients.push({
            email: nominee.email,
            isInternal: users.length > 0,
            userId: users.length > 0 ? users[0].id : undefined,
          })
        } catch (e) {
          recipients.push({ email: nominee.email, isInternal: false })
        }
      }
    }
    
    const externalEmails = JSON.parse(message.external_emails || "[]")
    if (externalEmails.length > 0) {
      for (const email of externalEmails) {
        recipients.push({ email, isInternal: false })
      }
    }
  } else if (message.recipient_type === "custom_emails") {
    const customEmails = JSON.parse(message.custom_emails || "[]")
    for (const email of customEmails) {
      recipients.push({ email, isInternal: false })
    }
  }

  // Get URLs
  let attachmentUrl: string | null = null
  if (message.attachment_url) {
    const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
    const filename = Array.isArray(message.attachment_url) ? message.attachment_url[0] : message.attachment_url
    if (filename) {
      attachmentUrl = `${pbUrl}/api/files/${message.collectionId}/${message.id}/${encodeURIComponent(filename)}`
    }
  }

  let voiceNoteUrl: string | null = null
  if (message.voice_note_url) {
    const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
    const filename = Array.isArray(message.voice_note_url) ? message.voice_note_url[0] : message.voice_note_url
    if (filename) {
      voiceNoteUrl = `${pbUrl}/api/files/${message.collectionId}/${message.id}/${encodeURIComponent(filename)}`
    }
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const { sendMail } = await import("@/lib/mailer")

  // Send emails
  for (const recipient of recipients) {
    try {
      if (recipient.isInternal) {
        await sendMail({
          to: recipient.email,
          subject: `Scheduled Message from ${senderName}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #333;">You have a scheduled message from ${senderName}</h2>
              <p style="color: #555;">A scheduled message has been delivered to you. Click the button below to view it.</p>
              <p style="margin-top: 30px;">
                <a href="${appUrl}/dashboard/special-message/view/${message.id}" style="display: inline-block; padding: 12px 24px; background-color: #0a2642; color: white; text-decoration: none; border-radius: 5px; font-weight: 500;">
                  View Message
                </a>
              </p>
            </div>
          `,
        })
        
        await pb.collection("internal_notifications").create({
          user_id: recipient.userId,
          type: "special_message",
          title: `Scheduled message from ${senderName}`,
          message: `You have received a scheduled message. Click to view.`,
          link: `/dashboard/special-message/view/${message.id}`,
          is_read: false,
        })
      } else {
        await sendMail({
          to: recipient.email,
          subject: `Special Message from ${senderName}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #333;">Special Message from ${senderName}</h2>
              <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p style="white-space: pre-wrap; color: #555;">${message.message}</p>
              </div>
              ${voiceNoteUrl ? `
                <p style="margin-top: 20px;">
                  <a href="${voiceNoteUrl}" style="display: inline-block; padding: 10px 20px; background-color: #10b981; color: white; text-decoration: none; border-radius: 5px;">
                    🎤 Listen to Voice Note
                  </a>
                </p>
              ` : ""}
              ${attachmentUrl ? `
                <p style="margin-top: 20px;">
                  <a href="${attachmentUrl}" style="display: inline-block; padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px;">
                    📎 View Attachment
                  </a>
                </p>
              ` : ""}
            </div>
          `,
        })
      }
    } catch (e) {
      console.error(`Failed to send to ${recipient.email}:`, e)
    }
  }

  // Mark as delivered
  await pb.collection("special_messages").update(messageId, {
    is_delivered: true,
    delivered_at: new Date().toISOString(),
  })
}
