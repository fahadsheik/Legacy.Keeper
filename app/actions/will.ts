"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { revalidatePath } from "next/cache"
import { notifyNomineesAboutFinanceUpdate } from "./nominee-notifications"

const pbUrl = () => (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? 'http://127.0.0.1:8090').replace(/\/$/, '')

function buildFileUrl(record: any, filename: string | null | undefined) {
  if (!filename) return null
  const raw = Array.isArray(filename) ? filename[0] : filename
  if (!raw) return null
  return `${pbUrl()}/api/files/${record.collectionId}/${record.id}/${encodeURIComponent(raw)}`
}

export async function addWill(formData: FormData) {
  try {
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const pb = await getAuthenticatedPocketBase()

    const pbFormData = new FormData()
    pbFormData.append("user_id", user.id)
    pbFormData.append("title", formData.get("title") as string)
    pbFormData.append("creation_date", formData.get("creation_date") as string)
    pbFormData.append("lawyer_name", formData.get("lawyer_name") as string)
    pbFormData.append("lawyer_number", formData.get("lawyer_number") as string)
    pbFormData.append("description", formData.get("description") as string)
    pbFormData.append("nominee_access", (formData.get("nominee_access") as string) || "immediate")
    if (formData.get("access_date")) {
      pbFormData.append("access_date", formData.get("access_date") as string)
    }

    const attachmentFile = formData.get("attachment") as File
    if (attachmentFile && attachmentFile.size > 0) {
      pbFormData.append("attachment_url", attachmentFile, attachmentFile.name)
    }

    const record = await pb.collection("wills").create(pbFormData)
    const fileUrl = buildFileUrl(record, record.attachment_url)
    
    const title = formData.get("title") as string
    
    // Notify nominees with immediate access
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: title,
      itemType: "will",
      action: "added",
      category: "Financial Planning",
      dashboardPath: "/dashboard/will",
    })

    revalidatePath("/dashboard/will")
    return { success: true, data: { ...record, attachment_url: fileUrl } }
  } catch (error: any) {
    console.error("Error adding will:", error)
    return { success: false, error: error.message }
  }
}

export async function updateWill(formData: FormData) {
  try {
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const id = formData.get("id") as string
    const pb = await getAuthenticatedPocketBase()

    const existing = await pb.collection("wills").getOne(id).catch(() => null)
    if (!existing || existing.user_id !== user.id) {
      return { success: false, error: "Record not found or not authorized" }
    }

    const pbFormData = new FormData()
    pbFormData.append("title", formData.get("title") as string)
    pbFormData.append("creation_date", formData.get("creation_date") as string)
    pbFormData.append("lawyer_name", formData.get("lawyer_name") as string)
    pbFormData.append("lawyer_number", formData.get("lawyer_number") as string)
    pbFormData.append("description", formData.get("description") as string)
    pbFormData.append("nominee_access", (formData.get("nominee_access") as string) || "immediate")
    if (formData.get("access_date")) {
      pbFormData.append("access_date", formData.get("access_date") as string)
    }

    const attachmentFile = formData.get("attachment") as File
    if (attachmentFile && attachmentFile.size > 0) {
      pbFormData.append("attachment_url", attachmentFile, attachmentFile.name)
    }

    const record = await pb.collection("wills").update(id, pbFormData)
    const fileUrl = buildFileUrl(record, record.attachment_url)
    
    const title = formData.get("title") as string
    
    // Notify nominees with immediate access
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: title,
      itemType: "will",
      action: "updated",
      category: "Financial Planning",
      dashboardPath: "/dashboard/will",
    })

    revalidatePath("/dashboard/will")
    return { success: true, data: { ...record, attachment_url: fileUrl } }
  } catch (error: any) {
    console.error("Error updating will:", error)
    return { success: false, error: error.message }
  }
}

export async function deleteWill(id: string) {
  try {
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const pb = await getAuthenticatedPocketBase()

    const existing = await pb.collection("wills").getOne(id).catch(() => null)
    if (!existing || existing.user_id !== user.id) {
      return { success: false, error: "Record not found or not authorized" }
    }

    await pb.collection("wills").delete(id)
    revalidatePath("/dashboard/will")
    return { success: true }
  } catch (error: any) {
    console.error("Error deleting will:", error)
    return { success: false, error: error.message }
  }
}

export async function getWills() {
  try {
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated", data: [] }

    const pb = await getAuthenticatedPocketBase()
    const result = await pb.collection("wills").getList(1, 100, {
      filter: `user_id = "${user.id}"`,
      sort: "-created",
    })

    const items = result.items.map((record) => ({
      ...record,
      attachment_url: buildFileUrl(record, record.attachment_url),
    }))

    return { success: true, data: items }
  } catch (error: any) {
    console.error("Error fetching wills:", error)
    return { success: false, error: error.message, data: [] }
  }
}
