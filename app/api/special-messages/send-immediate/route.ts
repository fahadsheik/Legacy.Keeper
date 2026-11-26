import { NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { sendMail } from "@/lib/mailer"
import { formatDistanceToNow } from "date-fns"

export async function POST(request: Request) {
  try {
    console.log("=== Send Immediate Email API Called ===")
    const { messageId } = await request.json()
    console.log("Message ID:", messageId)
    
    if (!messageId) {
      console.error("No message ID provided")
      return NextResponse.json({ error: "Message ID required" }, { status: 400 })
    }

    const pb = await getAuthenticatedPocketBase()
    console.log("PocketBase authenticated")
    
    const message = await pb.collection("special_messages").getOne(messageId, {
      expand: "sender_id",
    })
    console.log("Message retrieved:", {
      id: message.id,
      recipient_type: message.recipient_type,
      delivery_trigger: message.delivery_trigger,
    })

    const sender = message.expand?.sender_id
    const senderName = sender?.name || sender?.email || "A Legacy Keeper user"
    console.log("Sender name:", senderName)

    let recipients: { email: string; isInternal: boolean; userId?: string }[] = []

    console.log("=== Parsing Recipients ===")
    console.log("Raw message data:", {
      recipient_type: message.recipient_type,
      nominee_ids: message.nominee_ids,
      external_emails: message.external_emails,
      custom_emails: message.custom_emails,
    })

    // Get recipient emails
    if (message.recipient_type === "nominees") {
      console.log("Processing nominees recipient type")
      const nomineeIds = JSON.parse(message.nominee_ids || "[]")
      console.log("Parsed nominee IDs:", nomineeIds)
      
      if (nomineeIds.length > 0) {
        const nominees = await pb.collection("nominees").getFullList({
          filter: nomineeIds.map((id: string) => `id = "${id}"`).join(" || "),
        })
        console.log("Nominees found:", nominees.length)
        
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
      
      const externalEmailsRaw = message.external_emails || "[]"
      console.log("External emails raw:", externalEmailsRaw)
      const externalEmails = JSON.parse(externalEmailsRaw)
      console.log("Parsed external emails:", externalEmails)
      
      if (externalEmails.length > 0) {
        for (const email of externalEmails) {
          console.log("Adding external email:", email)
          recipients.push({ email, isInternal: false })
        }
      }
    } else if (message.recipient_type === "custom_emails") {
      console.log("Processing custom_emails recipient type")
      const customEmailsRaw = message.custom_emails || "[]"
      console.log("Custom emails raw value:", customEmailsRaw)
      console.log("Custom emails type:", typeof customEmailsRaw)
      
      try {
        const customEmails = JSON.parse(customEmailsRaw)
        console.log("Parsed custom emails:", customEmails)
        console.log("Parsed custom emails length:", customEmails.length)
        
        if (Array.isArray(customEmails)) {
          for (const email of customEmails) {
            console.log("Adding custom email:", email)
            recipients.push({ email, isInternal: false })
          }
        } else {
          console.error("custom_emails is not an array:", customEmails)
        }
      } catch (parseError: any) {
        console.error("Failed to parse custom_emails:", parseError.message)
        console.error("Raw value was:", customEmailsRaw)
      }
    } else {
      console.warn("Unknown recipient_type:", message.recipient_type)
    }

    console.log("=== Recipients Parsing Complete ===")
    console.log("Total recipients built:", recipients.length)

    console.log("Total recipients:", recipients.length)
    console.log("Recipients:", recipients.map(r => ({ email: r.email, isInternal: r.isInternal })))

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

    // Send emails
    let sentCount = 0
    const errors: string[] = []
    
    for (const recipient of recipients) {
      try {
        console.log(`Sending email to ${recipient.email} (internal: ${recipient.isInternal})`)
        
        if (recipient.isInternal) {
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
              </div>
            `,
          })
          console.log(`✓ Email sent to ${recipient.email}`)
          
          if (recipient.userId) {
            await pb.collection("internal_notifications").create({
              user_id: recipient.userId,
              type: "special_message",
              title: `New message from ${senderName}`,
              message: `You have received a special message. Click to view.`,
              link: `/dashboard/special-message/view/${message.id}`,
              is_read: false,
            })
            console.log(`✓ Notification created for user ${recipient.userId}`)
          }
        } else {
          // External user - send email with view button
          const messageUrl = `${appUrl}/message/${message.id}`
          const deliveryTime = formatDistanceToNow(new Date(message.created), { addSuffix: true })
          
          await sendMail({
            to: recipient.email,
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
                              This message was sent to you through <strong>Legacy Keeper</strong>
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
          console.log(`✓ Email sent to ${recipient.email}`)
        }
        sentCount++
      } catch (e: any) {
        console.error(`✗ Failed to send to ${recipient.email}:`, e.message)
        errors.push(`${recipient.email}: ${e.message}`)
      }
    }

    // Mark as delivered
    await pb.collection("special_messages").update(messageId, {
      is_delivered: true,
      delivered_at: new Date().toISOString(),
    })
    console.log("Message marked as delivered")

    console.log(`=== Email sending complete: ${sentCount}/${recipients.length} sent ===`)
    
    return NextResponse.json({ 
      success: true, 
      sentCount, 
      totalRecipients: recipients.length,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (e: any) {
    console.error("=== Error in send-immediate API ===")
    console.error(e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
