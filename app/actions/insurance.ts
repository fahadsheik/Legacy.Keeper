"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { revalidatePath } from "next/cache"
import { notifyNomineesAboutFinanceUpdate } from "./nominee-notifications"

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

export async function getInsuranceCount() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { count: 0 }

    const records = await pb
      .collection("insurance")
      .getFullList({ filter: `user_id = "${user.id}"`, fields: "id" })
    return { count: records.length }
  } catch (e: any) {
    console.error("Error fetching insurance count:", e)
    return { count: 0 }
  }
}

export async function getInsuranceList(
  page = 1,
  pageSize = 5,
  insuranceType?: string,
  searchQuery?: string,
  userIdOverride?: string
) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { data: [], count: 0 }

    const userId = userIdOverride || user.id
    const filters: string[] = [`user_id = "${userId}"`]

    if (insuranceType && insuranceType !== "All") {
      filters.push(`insurance_type = "${insuranceType}"`)
    }
    if (searchQuery) {
      filters.push(`(name ~ "${searchQuery}" || description ~ "${searchQuery}")`)
    }

    const result = await pb.collection("insurance").getList(page, pageSize, {
      filter: filters.join(" && "),
      sort: "-date",
    })

    return { data: result.items, count: result.totalItems }
  } catch (e: any) {
    console.error("Error fetching insurance list:", e)
    return { data: [], count: 0 }
  }
}

export async function addInsurance(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const name = formData.get("name") as string
    const insuranceType = formData.get("insuranceType") as string
    const date = (formData.get("date") as string) || new Date().toISOString().split("T")[0]
    const amount = Number.parseFloat(formData.get("amount") as string) || 0

    if (!name || !insuranceType || !date || isNaN(amount)) {
      return { success: false, error: "Missing required fields" }
    }

    // Upload file to user_files if provided, otherwise use existing URL
    let finalAttachmentUrl: string | null = (formData.get("attachmentUrl") as string) || null
    const attachmentFile = formData.get("attachmentFile") as File
    if (attachmentFile && attachmentFile.size > 0) {
      finalAttachmentUrl = await uploadToUserFiles(attachmentFile, user.id)
    }

    const data = {
      user_id: user.id,
      name,
      insurance_type: insuranceType,
      date,
      amount,
      coverage_period: (formData.get("coveragePeriod") as string) || null,
      description: (formData.get("description") as string) || null,
      attachment_url: finalAttachmentUrl,
      nominee_access: (formData.get("nominee_access") as string) || "immediate",
      access_date: (formData.get("access_date") as string) || null,
    }

    const record = await pb.collection("insurance").create(data)
    
    // Notify nominees with immediate access
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: name,
      itemType: "insurance",
      action: "added",
      category: "Family",
      dashboardPath: "/dashboard/insurance",
    })
    
    revalidatePath("/dashboard/insurance")
    return { success: true, data: record }
  } catch (e: any) {
    console.error("Exception adding insurance:", e)
    return { success: false, error: e.message ?? "Failed to add insurance" }
  }
}

export async function updateInsurance(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const id = formData.get("id") as string

    // Upload new file if provided, keep existing URL, or clear if removed
    let finalAttachmentUrl: string | null | undefined = undefined
    const attachmentFile = formData.get("attachmentFile") as File
    if (attachmentFile && attachmentFile.size > 0) {
      finalAttachmentUrl = await uploadToUserFiles(attachmentFile, user.id)
    } else if (formData.get("removeAttachmentUrl")) {
      finalAttachmentUrl = null
    } else if (formData.get("attachmentUrl")) {
      finalAttachmentUrl = formData.get("attachmentUrl") as string
    }

    const updateData: Record<string, unknown> = {
      name: formData.get("name") as string,
      insurance_type: formData.get("insuranceType") as string,
      date: formData.get("date") as string,
      amount: Number.parseFloat(formData.get("amount") as string),
      coverage_period: (formData.get("coveragePeriod") as string) || null,
      description: (formData.get("description") as string) || null,
      nominee_access: (formData.get("nominee_access") as string) || "immediate",
      access_date: (formData.get("access_date") as string) || null,
    }
    if (finalAttachmentUrl !== undefined) updateData.attachment_url = finalAttachmentUrl

    const record = await pb.collection("insurance").update(id, updateData)
    
    // Notify nominees with immediate access
    const name = formData.get("name") as string
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: name,
      itemType: "insurance",
      action: "updated",
      category: "Family",
      dashboardPath: "/dashboard/insurance",
    })
    
    revalidatePath("/dashboard/insurance")
    return { success: true, data: record }
  } catch (e: any) {
    console.error("Error updating insurance:", e)
    return { success: false, error: e.message ?? "Failed to update insurance" }
  }
}

export async function deleteInsurance(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    await pb.collection("insurance").delete(id)
    revalidatePath("/dashboard/insurance")
    return { success: true }
  } catch (e: any) {
    console.error("Error deleting insurance:", e)
    return { success: false, error: e.message ?? "Failed to delete insurance" }
  }
}

export async function getInsuranceById(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { data: null, error: "Not authenticated" }

    const record = await pb.collection("insurance").getOne(id)
    return { data: record, error: null }
  } catch (e: any) {
    console.error("Error fetching insurance:", e)
    return { data: null, error: e.message ?? "Record not found" }
  }
}
