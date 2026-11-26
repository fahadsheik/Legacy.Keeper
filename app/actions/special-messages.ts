"use server"

import { revalidatePath } from "next/cache"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { sendMail } from "@/lib/mailer"
import { formatDistanceToNow } from "date-fns"

export async function getSpecialMessages() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "Not authenticated", data: null }

    const messages = await pb
      .collection("special_messages")
      .getFullList({ filter: `sender_id = "${user.id}"`, sort: "-created" })

    // Fetch nominees for this user
    const nominees = await pb.collection("nominees").getFullList({
      filter: `user_id = "${user.id}"`,
      fields: "id,name,email,status",
    })

    const messagesWithDetails = messages.map((message: any) => {
      let recipientDetails: any[] = []
      
      console.log("Processing message:", message.id, "Type:", message.recipient_type)
      
      if (message.recipient_type === "nominees") {
        const nomineeIds = JSON.parse(message.nominee_ids || "[]")
        recipientDetails = nominees.filter((n: any) => nomineeIds.includes(n.id))
        
        // Add external emails if any
        const externalEmails = JSON.parse(message.external_emails || "[]")
        console.log("External emails:", externalEmails)
        if (externalEmails.length > 0) {
          recipientDetails = [
            ...recipientDetails,
            ...externalEmails.map((email: string) => ({ email, type: "external", name: email }))
          ]
        }
      } else if (message.recipient_type === "custom_emails") {
        const emails = JSON.parse(message.custom_emails || "[]")
        console.log("Custom emails:", emails)
        recipientDetails = emails.map((email: string) => ({ email, type: "custom", name: email }))
      }

      console.log("Recipients for message", message.id, ":", recipientDetails)

      return {
        ...message,
        recipients: recipientDetails,
      }
    })

    return messagesWithDetails
  } catch (e: any) {
    console.error("Error fetching special messages:", e)
    return []
  }
}

export async function getNominees() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return []

    const nominees = await pb.collection("nominees").getFullList({
      filter: `user_id = "${user.id}"`,
      fields: "id,name,email,status",
      sort: "name",
    })

    return nominees
  } catch (e: any) {
    console.error("Error fetching nominees:", e)
    return []
  }
}

export async function createSpecialMessage(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const message = formData.get("message") as string
    const recipientType = formData.get("recipientType") as string
    const deliveryTrigger = formData.get("deliveryTrigger") as string || "after_death"
    const scheduledDate = formData.get("scheduledDate") as string || null
    const file = formData.get("file") as File | null
    const voiceNote = formData.get("voiceNote") as File | null

    console.log("=== Creating Special Message ===")
    console.log("Recipient Type:", recipientType)
    console.log("Delivery Trigger:", deliveryTrigger)

    if (!message || !recipientType) {
      return { success: false, error: "Message and recipient type are required" }
    }

    const payload: Record<string, any> = {
      sender_id: user.id,
      message,
      recipient_type: recipientType,
      delivery_trigger: deliveryTrigger,
      is_delivered: false,
    }

    if (scheduledDate) {
      payload.scheduled_date = scheduledDate
    }

    // Handle different recipient types
    if (recipientType === "nominees") {
      const nomineeIdsJson = formData.get("nomineeIds") as string
      const nomineeIds = JSON.parse(nomineeIdsJson || "[]")
      const externalEmailsJson = formData.get("externalEmails") as string
      const externalEmails = JSON.parse(externalEmailsJson || "[]")
      
      console.log("Nominee IDs:", nomineeIds)
      console.log("External Emails:", externalEmails)
      
      if (nomineeIds.length === 0 && externalEmails.length === 0) {
        return { success: false, error: "Please select at least one nominee or add an external email" }
      }
      
      if (nomineeIds.length > 0) {
        payload.nominee_ids = JSON.stringify(nomineeIds)
      }
      if (externalEmails.length > 0) {
        payload.external_emails = JSON.stringify(externalEmails)
      }
    } else if (recipientType === "custom_emails") {
      const customEmailsJson = formData.get("customEmails") as string
      const customEmails = JSON.parse(customEmailsJson || "[]")
      
      console.log("Custom Emails:", customEmails)
      
      if (customEmails.length === 0) {
        return { success: false, error: "Please add at least one email address" }
      }
      payload.custom_emails = JSON.stringify(customEmails)
    }

    console.log("Payload to save:", payload)
    console.log("Payload keys:", Object.keys(payload))
    console.log("Payload values:", Object.values(payload))

    let record: any
    if (file && file.size > 0) {
      const fd = new FormData()
      for (const [key, value] of Object.entries(payload)) {
        fd.append(key, typeof value === "object" ? JSON.stringify(value) : String(value))
      }
      fd.append("attachment_url", file, file.name)
      if (voiceNote && voiceNote.size > 0) {
        fd.append("voice_note_url", voiceNote, voiceNote.name)
      }
      record = await pb.collection("special_messages").create(fd)
    } else if (voiceNote && voiceNote.size > 0) {
      const fd = new FormData()
      for (const [key, value] of Object.entries(payload)) {
        fd.append(key, typeof value === "object" ? JSON.stringify(value) : String(value))
      }
      fd.append("voice_note_url", voiceNote, voiceNote.name)
      record = await pb.collection("special_messages").create(fd)
    } else {
      record = await pb.collection("special_messages").create(payload)
    }

    console.log("Record created:", {
      id: record.id,
      recipient_type: record.recipient_type,
      nominee_ids: record.nominee_ids,
      external_emails: record.external_emails,
      custom_emails: record.custom_emails,
      delivery_trigger: record.delivery_trigger,
    })
    console.log("Full record object:", JSON.stringify(record, null, 2))

    revalidatePath("/dashboard/special-message")
    
    // Return success immediately - don't wait for email delivery
    return { success: true, data: record }
  } catch (e: any) {
    console.error("Error creating special message:", e)
    return { success: false, error: e.message ?? "Failed to create special message" }
  }
}

export async function updateSpecialMessage(id: string, formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    // Check ownership
    const existing = await pb.collection("special_messages").getOne(id)
    if (existing.sender_id !== user.id) {
      return { success: false, error: "Unauthorized" }
    }

    // Don't allow editing delivered messages
    if (existing.is_delivered) {
      return { success: false, error: "Cannot edit a message that has already been delivered" }
    }

    const message = formData.get("message") as string
    const recipientType = formData.get("recipientType") as string
    const deliveryTrigger = formData.get("deliveryTrigger") as string || "after_death"
    const file = formData.get("file") as File | null
    const voiceNote = formData.get("voiceNote") as File | null

    const payload: Record<string, any> = {
      message,
      recipient_type: recipientType,
      delivery_trigger: deliveryTrigger,
    }

    // Handle different recipient types
    if (recipientType === "nominees") {
      const nomineeIdsJson = formData.get("nomineeIds") as string
      const nomineeIds = JSON.parse(nomineeIdsJson || "[]")
      const externalEmailsJson = formData.get("externalEmails") as string
      const externalEmails = JSON.parse(externalEmailsJson || "[]")
      
      if (nomineeIds.length > 0) {
        payload.nominee_ids = JSON.stringify(nomineeIds)
      } else {
        payload.nominee_ids = null
      }
      
      if (externalEmails.length > 0) {
        payload.external_emails = JSON.stringify(externalEmails)
      } else {
        payload.external_emails = null
      }
      
      payload.custom_emails = null
    } else if (recipientType === "custom_emails") {
      const customEmailsJson = formData.get("customEmails") as string
      const customEmails = JSON.parse(customEmailsJson || "[]")
      payload.custom_emails = JSON.stringify(customEmails)
      payload.nominee_ids = null
      payload.external_emails = null
    }

    let record: any
    if (file && file.size > 0) {
      const fd = new FormData()
      for (const [key, value] of Object.entries(payload)) {
        if (value !== null) {
          fd.append(key, typeof value === "object" ? JSON.stringify(value) : String(value))
        }
      }
      fd.append("attachment_url", file, file.name)
      if (voiceNote && voiceNote.size > 0) {
        fd.append("voice_note_url", voiceNote, voiceNote.name)
      }
      record = await pb.collection("special_messages").update(id, fd)
    } else if (voiceNote && voiceNote.size > 0) {
      const fd = new FormData()
      for (const [key, value] of Object.entries(payload)) {
        if (value !== null) {
          fd.append(key, typeof value === "object" ? JSON.stringify(value) : String(value))
        }
      }
      fd.append("voice_note_url", voiceNote, voiceNote.name)
      record = await pb.collection("special_messages").update(id, fd)
    } else {
      record = await pb.collection("special_messages").update(id, payload)
    }

    revalidatePath("/dashboard/special-message")
    return { success: true, data: record }
  } catch (e: any) {
    console.error("Error updating special message:", e)
    return { success: false, error: e.message ?? "Failed to update special message" }
  }
}

export async function deleteSpecialMessage(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    // Check ownership
    const existing = await pb.collection("special_messages").getOne(id)
    if (existing.sender_id !== user.id) {
      return { success: false, error: "Unauthorized" }
    }

    await pb.collection("special_messages").delete(id)
    revalidatePath("/dashboard/special-message")
    return { success: true }
  } catch (e: any) {
    console.error("Error deleting special message:", e)
    return { success: false, error: e.message ?? "Failed to delete special message" }
  }
}

/**
 * Trustee confirms death and triggers delivery of special messages
 */
export async function confirmDeathAndDeliverMessages(userId: string, reason: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const trustee = await getUserFromCookie()
    if (!trustee) return { success: false, error: "Not authenticated" }

    // Verify trustee relationship
    const trustees = await pb.collection("trustees").getFullList({
      filter: `user_id = "${userId}" && email = "${trustee.email}" && status = "accepted"`,
    })

    if (trustees.length === 0) {
      return { success: false, error: "Only assigned trustees can confirm death" }
    }

    // Get all undelivered messages for this user
    const messages = await pb.collection("special_messages").getFullList({
      filter: `sender_id = "${userId}" && is_delivered = false && delivery_trigger = "after_death"`,
    })

    if (messages.length === 0) {
      return { success: true, messagesDelivered: 0, message: "No pending messages to deliver" }
    }

    // Get user details
    const userRecord = await pb.collection("users").getOne(userId)
    const userName = userRecord.name || userRecord.email || "A Legacy Keeper user"

    // Deliver each message
    let deliveredCount = 0
    for (const msg of messages) {
      try {
        await deliverSpecialMessage(msg.id, trustee.id, userName)
        deliveredCount++
      } catch (e) {
        console.error(`Failed to deliver message ${msg.id}:`, e)
      }
    }

    revalidatePath("/dashboard")
    return {
      success: true,
      messagesDelivered: deliveredCount,
      message: `Successfully delivered ${deliveredCount} special message(s)`,
    }
  } catch (e: any) {
    console.error("Error confirming death and delivering messages:", e)
    return { success: false, error: e.message ?? "Failed to deliver messages" }
  }
}

/**
 * Deliver a special message immediately (for immediate delivery)
 */
async function deliverSpecialMessageNow(messageId: string, deliveredBy: string, senderName: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const message = await pb.collection("special_messages").getOne(messageId)

    let recipients: { email: string; isInternal: boolean; userId?: string }[] = []

    // Get recipient emails based on type
    if (message.recipient_type === "nominees") {
      // Get nominee emails
      const nomineeIds = JSON.parse(message.nominee_ids || "[]")
      if (nomineeIds.length > 0) {
        const nominees = await pb.collection("nominees").getFullList({
          filter: nomineeIds.map((id: string) => `id = "${id}"`).join(" || "),
        })
        
        // Check if nominees are internal users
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
      
      // Add external emails if any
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

    // Get attachment URL if exists
    let attachmentUrl: string | null = null
    if (message.attachment_url) {
      const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
      const filename = Array.isArray(message.attachment_url) ? message.attachment_url[0] : message.attachment_url
      if (filename) {
        attachmentUrl = `${pbUrl}/api/files/${message.collectionId}/${message.id}/${encodeURIComponent(filename)}`
      }
    }

    // Get voice note URL if exists
    let voiceNoteUrl: string | null = null
    if (message.voice_note_url) {
      const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
      const filename = Array.isArray(message.voice_note_url) ? message.voice_note_url[0] : message.voice_note_url
      if (filename) {
        voiceNoteUrl = `${pbUrl}/api/files/${message.collectionId}/${message.id}/${encodeURIComponent(filename)}`
      }
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

    // Send email to each recipient
    for (const recipient of recipients) {
      try {
        if (recipient.isInternal) {
          // Internal user - send notification with link to view in app
          await sendMail({
            to: recipient.email,
            subject: `New Special Message from ${senderName}`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #333;">You have a new special message from ${senderName}</h2>
                <p style="color: #555;">A special message has been sent to you. Click the button below to view it in your dashboard.</p>
                <p style="margin-top: 30px;">
                  <a href="${appUrl}/dashboard/special-message/view/${message.id}" style="display: inline-block; padding: 12px 24px; background-color: #0a2642; color: white; text-decoration: none; border-radius: 5px; font-weight: 500;">
                    View Message
                  </a>
                </p>
                <p style="color: #888; font-size: 12px; margin-top: 30px;">
                  This message was sent to you through Legacy Keeper.
                </p>
              </div>
            `,
          })
          
          // Create internal notification
          if (recipient.userId) {
            await pb.collection("internal_notifications").create({
              user_id: recipient.userId,
              type: "special_message",
              title: `New message from ${senderName}`,
              message: `You have received a special message. Click to view.`,
              link: `/dashboard/special-message/view/${message.id}`,
              is_read: false,
            })
          }
        } else {
          // External user - send full message in email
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
              <p style="color: #888; font-size: 12px; margin-top: 30px;">
                This message was sent to you by ${senderName} through Legacy Keeper.
              </p>
            </div>
          `,
        })
      }
    } catch (e) {
      console.error(`Failed to send email to ${recipient.email}:`, e)
    }
  }

  // Mark message as delivered
  await pb.collection("special_messages").update(messageId, {
    is_delivered: true,
    delivered_at: new Date().toISOString(),
    delivered_by: deliveredBy,
  })
  } catch (error: any) {
    console.error("Error in deliverSpecialMessageNow:", error)
    throw error
  }
}

/**
 * Deliver a single special message (for after-death delivery)
 */
async function deliverSpecialMessage(messageId: string, deliveredBy: string, senderName: string) {
  const pb = await getAuthenticatedPocketBase()
  const message = await pb.collection("special_messages").getOne(messageId)

  let recipients: string[] = []

  // Get recipient emails based on type
  if (message.recipient_type === "nominees") {
    // Get nominee emails
    const nomineeIds = JSON.parse(message.nominee_ids || "[]")
    if (nomineeIds.length > 0) {
      const nominees = await pb.collection("nominees").getFullList({
        filter: nomineeIds.map((id: string) => `id = "${id}"`).join(" || "),
      })
      recipients = nominees.map((n: any) => n.email)
    }
    
    // Add external emails if any
    const externalEmails = JSON.parse(message.external_emails || "[]")
    if (externalEmails.length > 0) {
      recipients = [...recipients, ...externalEmails]
    }
  } else if (message.recipient_type === "custom_emails") {
    recipients = JSON.parse(message.custom_emails || "[]")
  }

  // Get attachment URL if exists
  let attachmentUrl: string | null = null
  if (message.attachment_url) {
    const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
    const filename = Array.isArray(message.attachment_url) ? message.attachment_url[0] : message.attachment_url
    if (filename) {
      attachmentUrl = `${pbUrl}/api/files/${message.collectionId}/${message.id}/${encodeURIComponent(filename)}`
    }
  }

  // Get voice note URL if exists
  let voiceNoteUrl: string | null = null
  if (message.voice_note_url) {
    const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
    const filename = Array.isArray(message.voice_note_url) ? message.voice_note_url[0] : message.voice_note_url
    if (filename) {
      voiceNoteUrl = `${pbUrl}/api/files/${message.collectionId}/${message.id}/${encodeURIComponent(filename)}`
    }
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  // Send email to each recipient
  for (const email of recipients) {
    try {
      const messageUrl = `${appUrl}/message/${message.id}`
      const deliveryTime = formatDistanceToNow(new Date(message.created), { addSuffix: true })
      
      await sendMail({
        to: email,
        subject: `Special Message from ${senderName}`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="margin: 0; padding: 0; background-color: #f5f7fa; font-family: Arial, sans-serif;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f7fa; padding: 40px 20px;">
              <tr>
                <td align="center">
                  <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
                    
                    <!-- Header with gradient -->
                    <tr>
                      <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
                        <div style="width: 80px; height: 80px; background-color: rgba(255, 255, 255, 0.2); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; font-size: 36px; color: white; font-weight: bold; line-height: 80px;">
                          ${senderName.charAt(0)}
                        </div>
                        <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600;">
                          You Have a Special Message
                        </h1>
                      </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                      <td style="padding: 40px 30px;">
                        <p style="margin: 0 0 20px; color: #333333; font-size: 16px; line-height: 1.6;">
                          Hello,
                        </p>
                        <p style="margin: 0 0 20px; color: #333333; font-size: 16px; line-height: 1.6;">
                          <strong>${senderName}</strong> has sent you a special message through Legacy Keeper.
                        </p>
                        
                        <!-- Info Box -->
                        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8f9fa; border-left: 4px solid #667eea; border-radius: 6px; margin: 30px 0;">
                          <tr>
                            <td style="padding: 20px;">
                              <p style="margin: 0 0 10px; color: #666; font-size: 14px;">
                                <strong style="color: #333;">From:</strong> ${senderName}
                              </p>
                              <p style="margin: 0; color: #666; font-size: 14px;">
                                <strong style="color: #333;">Sent:</strong> ${deliveryTime}
                              </p>
                              ${message.voice_note_url ? `
                                <p style="margin: 10px 0 0; color: #666; font-size: 14px;">
                                  <strong style="color: #333;">📎 Includes:</strong> Voice note
                                </p>
                              ` : ""}
                              ${message.attachment_url ? `
                                <p style="margin: 10px 0 0; color: #666; font-size: 14px;">
                                  <strong style="color: #333;">📎 Includes:</strong> Attachment
                                </p>
                              ` : ""}
                            </td>
                          </tr>
                        </table>
                        
                        <p style="margin: 30px 0; color: #555555; font-size: 16px; line-height: 1.6;">
                          Click the button below to view your message:
                        </p>
                        
                        <!-- CTA Button -->
                        <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                          <tr>
                            <td align="center">
                              <a href="${messageUrl}" style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);">
                                View Message
                              </a>
                            </td>
                          </tr>
                        </table>
                        
                        <p style="margin: 30px 0 0; color: #999999; font-size: 13px; line-height: 1.6;">
                          If the button doesn't work, copy and paste this link into your browser:<br>
                          <a href="${messageUrl}" style="color: #667eea; word-break: break-all;">${messageUrl}</a>
                        </p>
                      </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                      <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
                        <p style="margin: 0 0 10px; color: #666666; font-size: 14px;">
                          This message was scheduled to be delivered to you by <strong>${senderName}</strong> through <strong>Legacy Keeper</strong>
                        </p>
                        <p style="margin: 0; color: #999999; font-size: 12px;">
                          A secure platform for managing and sharing important information with loved ones.
                        </p>
                      </td>
                    </tr>
                    
                  </table>
                </td>
              </tr>
            </table>
          </body>
          </html>
        `,
      })
    } catch (e) {
      console.error(`Failed to send email to ${email}:`, e)
    }
  }

  // Mark message as delivered
  await pb.collection("special_messages").update(messageId, {
    is_delivered: true,
    delivered_at: new Date().toISOString(),
    delivered_by: deliveredBy,
    death_confirmed_at: new Date().toISOString(),
    death_confirmed_by: deliveredBy,
  })
}

/**
 * Get pending messages count for a user (for trustee view)
 */
export async function getPendingMessagesCount(userId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const messages = await pb.collection("special_messages").getFullList({
      filter: `sender_id = "${userId}" && is_delivered = false && delivery_trigger = "after_death"`,
      fields: "id",
    })

    return { success: true, count: messages.length }
  } catch (e: any) {
    console.error("Error getting pending messages count:", e)
    return { success: false, count: 0 }
  }
}

/**
 * Get all users who have pending special messages (for trustee dashboard)
 */
export async function getUsersWithPendingMessages() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const trustee = await getUserFromCookie()
    if (!trustee) return { success: false, data: [] }

    // Get users where current user is a trustee
    const trustees = await pb.collection("trustees").getFullList({
      filter: `email = "${trustee.email}" && status = "accepted"`,
    })

    if (trustees.length === 0) {
      return { success: true, data: [] }
    }

    const userIds = trustees.map((t: any) => t.user_id)
    const usersWithMessages: any[] = []

    for (const userId of userIds) {
      const messages = await pb.collection("special_messages").getFullList({
        filter: `sender_id = "${userId}" && is_delivered = false && delivery_trigger = "after_death"`,
        fields: "id",
      })

      if (messages.length > 0) {
        const user = await pb.collection("users").getOne(userId)
        usersWithMessages.push({
          userId: user.id,
          userName: user.name || user.email,
          userEmail: user.email,
          pendingMessagesCount: messages.length,
        })
      }
    }

    return { success: true, data: usersWithMessages }
  } catch (e: any) {
    console.error("Error getting users with pending messages:", e)
    return { success: false, data: [] }
  }
}

/**
 * Get a special message for viewing (for internal users)
 */
export async function getSpecialMessageForViewing(messageId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const message = await pb.collection("special_messages").getOne(messageId, {
      expand: "sender_id",
    })

    // Check if user is a recipient
    let isRecipient = false

    if (message.recipient_type === "nominees") {
      const nomineeIds = JSON.parse(message.nominee_ids || "[]")
      if (nomineeIds.length > 0) {
        const nominees = await pb.collection("nominees").getFullList({
          filter: nomineeIds.map((id: string) => `id = "${id}"`).join(" || "),
        })
        isRecipient = nominees.some((n: any) => n.email === user.email)
      }
    } else if (message.recipient_type === "custom_emails") {
      const customEmails = JSON.parse(message.custom_emails || "[]")
      isRecipient = customEmails.includes(user.email)
    }

    if (!isRecipient && message.sender_id !== user.id) {
      return { success: false, error: "You don't have permission to view this message" }
    }

    return {
      success: true,
      data: {
        ...message,
        sender: message.expand?.sender_id || { name: "Unknown", email: "" },
      },
    }
  } catch (e: any) {
    console.error("Error getting special message for viewing:", e)
    return { success: false, error: e.message ?? "Failed to load message" }
  }
}

/**
 * Mark a special message notification as read
 */
export async function markMessageAsRead(messageId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false }

    // Find and mark notification as read
    const notifications = await pb.collection("internal_notifications").getFullList({
      filter: `user_id = "${user.id}" && link ~ "/special-message/view/${messageId}" && is_read = false`,
    })

    for (const notification of notifications) {
      await pb.collection("internal_notifications").update(notification.id, {
        is_read: true,
      })
    }

    return { success: true }
  } catch (e: any) {
    console.error("Error marking message as read:", e)
    return { success: false }
  }
}
