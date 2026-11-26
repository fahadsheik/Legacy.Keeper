"use server"

import { revalidatePath } from "next/cache"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { sendMail } from "@/lib/mailer"

async function notifyNomineesAboutDocument(userId: string, documentTitle: string, action: "added" | "updated") {
  try {
    const pb = await getAuthenticatedPocketBase()
    
    // Get user info
    const user = await pb.collection("users").getOne(userId)
    const userName = user.name || user.email || "A user"
    
    // Get all accepted nominees for this user
    const nominees = await pb.collection("nominees").getFullList({
      filter: `user_id = "${userId}" && status = "accepted"`,
    })
    
    if (nominees.length === 0) return
    
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    const documentsUrl = `${appUrl}/dashboard/documents`
    
    // Send email to each nominee
    for (const nominee of nominees) {
      try {
        await sendMail({
          to: nominee.email,
          subject: `${userName} has ${action} a document on Legacy Keeper`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #0a2642;">Document ${action === "added" ? "Added" : "Updated"}</h2>
              <p>Hi ${nominee.name},</p>
              <p>${userName} has ${action} a document titled "<strong>${documentTitle}</strong>" on Legacy Keeper.</p>
              <p>You can view this document in your nominee dashboard.</p>
              <div style="margin: 30px 0;">
                <a href="${documentsUrl}" style="background-color: #0a2642; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                  View Documents
                </a>
              </div>
              <p style="color: #666; font-size: 14px;">
                This is an automated notification from Legacy Keeper.
              </p>
            </div>
          `,
          text: `Hi ${nominee.name}, ${userName} has ${action} a document titled "${documentTitle}" on Legacy Keeper. View it here: ${documentsUrl}`,
        })
      } catch (emailError) {
        console.error(`Failed to send email to nominee ${nominee.email}:`, emailError)
        // Continue with other nominees even if one fails
      }
    }
  } catch (error) {
    console.error("Error notifying nominees about document:", error)
    // Non-fatal error, don't throw
  }
}

async function uploadToUserFiles(file: File, userId: string): Promise<string | null> {
  const pb = await getAuthenticatedPocketBase()
  const fd = new FormData()
  fd.append("user_id", userId)
  fd.append("file", file, file.name)
  const record = await pb.collection("user_files").create(fd)
  const rawFile = record.file
  const filename = Array.isArray(rawFile) ? rawFile[0] : rawFile
  if (!filename) return null
  const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
  return `${pbUrl}/api/files/${record.collectionId}/${record.id}/${encodeURIComponent(filename)}`
}

export async function addDocument({
  userId,
  title,
  description,
  documentType,
  file,
  nomineeAccess = "immediate",
  accessDate = null,
}: {
  userId: string
  title: string
  description: string
  documentType: string
  file: File | null
  nomineeAccess?: string
  accessDate?: string | null
}) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const uid = userId || user.id

    // Upload file to user_files first, get back a real URL
    let attachmentUrl: string | null = null
    if (file) {
      attachmentUrl = await uploadToUserFiles(file, uid)
    }

    const record = await pb.collection("documents").create({
      user_id: uid,
      title,
      description: description || null,
      document_type: documentType,
      attachment_url: attachmentUrl,
      nominee_access: nomineeAccess,
      access_date: accessDate,
    })

    // Send email notification to nominees if access is immediate
    if (nomineeAccess === "immediate") {
      await notifyNomineesAboutDocument(uid, title, "added")
    }

    revalidatePath("/dashboard/documents")
    return {
      success: true,
      data: {
        ...record,
        created_at: record.created_at ?? record.created,
        updated_at: record.updated_at ?? record.updated,
        attachment_url: attachmentUrl,
      },
    }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to add document" }
  }
}

export async function updateDocument({
  id,
  title,
  description,
  documentType,
  file,
  removeAttachment = false,
  nomineeAccess,
  accessDate,
}: {
  id: string
  title: string
  description: string
  documentType: string
  file: File | null
  removeAttachment?: boolean
  nomineeAccess?: string
  accessDate?: string | null
}) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    // Get the existing document to check for changes
    const existingDoc = await pb.collection("documents").getOne(id)
    const previousAccess = existingDoc.nominee_access

    // Upload new file if provided
    let attachmentUrl: string | null | undefined = undefined
    if (file) {
      attachmentUrl = await uploadToUserFiles(file, user.id)
    } else if (removeAttachment) {
      attachmentUrl = null
    }

    const updateData: Record<string, any> = {
      title,
      description: description || null,
      document_type: documentType,
    }
    if (attachmentUrl !== undefined) updateData.attachment_url = attachmentUrl
    if (nomineeAccess !== undefined) {
      updateData.nominee_access = nomineeAccess
      updateData.access_date = accessDate
    }

    const record = await pb.collection("documents").update(id, updateData)

    // Send email notification if access changed to immediate or access date changed
    if (nomineeAccess && (previousAccess !== nomineeAccess || existingDoc.access_date !== accessDate)) {
      if (nomineeAccess === "immediate") {
        await notifyNomineesAboutDocument(existingDoc.user_id, title, "updated")
      }
    }

    revalidatePath("/dashboard/documents")
    return {
      success: true,
      data: {
        ...record,
        created_at: record.created_at ?? record.created,
        updated_at: record.updated_at ?? record.updated,
        attachment_url: attachmentUrl !== undefined ? attachmentUrl : record.attachment_url,
      },
    }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to update document" }
  }
}

export async function deleteDocument({ id }: { id: string }) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    await pb.collection("documents").delete(id)
    revalidatePath("/dashboard/documents")
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to delete document" }
  }
}
