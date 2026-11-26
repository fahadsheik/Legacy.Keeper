"use server"

import { revalidatePath } from "next/cache"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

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

export async function getHealthRecords() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated", data: [] }

    const records = await pb
      .collection("health_records")
      .getFullList({ filter: `user_id = "${user.id}"`, sort: "-created" })

    return { success: true, data: records }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to fetch health records", data: [] }
  }
}

export async function getHealthRecordById(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated", data: null }

    const record = await pb
      .collection("health_records")
      .getFirstListItem(`id = "${id}" && user_id = "${user.id}"`)

    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Health record not found", data: null }
  }
}

export async function createHealthRecord(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const memberName = formData.get("memberName") as string
    if (!memberName) return { success: false, error: "Member name is required" }

    const data = {
      user_id: user.id,
      member_name: memberName,
      dob: (formData.get("dob") as string) || null,
      gender: (formData.get("gender") as string) || null,
      blood_group: (formData.get("bloodGroup") as string) || null,
      contact_number: (formData.get("contactNumber") as string) || null,
      medical_conditions: (formData.get("medicalConditions") as string) || null,
      allergies: (formData.get("allergies") as string) || null,
      medications: (formData.get("medications") as string) || null,
      emergency_contact: (formData.get("emergencyContact") as string) || null,
    }

    // Upload file to user_files if provided
    let attachmentUrl: string | null = null
    const attachmentFile = formData.get("attachmentFile") as File
    if (attachmentFile && attachmentFile.size > 0) {
      attachmentUrl = await uploadToUserFiles(attachmentFile, user.id)
    }

    await pb.collection("health_records").create({ ...data, attachment_url: attachmentUrl })
    revalidatePath("/dashboard/health-records")
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to create health record" }
  }
}

export async function updateHealthRecord(id: string, formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const memberName = formData.get("memberName") as string
    if (!memberName) return { success: false, error: "Member name is required" }

    const data = {
      member_name: memberName,
      dob: (formData.get("dob") as string) || null,
      gender: (formData.get("gender") as string) || null,
      blood_group: (formData.get("bloodGroup") as string) || null,
      contact_number: (formData.get("contactNumber") as string) || null,
      medical_conditions: (formData.get("medicalConditions") as string) || null,
      allergies: (formData.get("allergies") as string) || null,
      medications: (formData.get("medications") as string) || null,
      emergency_contact: (formData.get("emergencyContact") as string) || null,
    }

    // Upload new file if provided, keep existing URL if not changed
    const updatePayload: Record<string, unknown> = { ...data }
    const attachmentFile = formData.get("attachmentFile") as File
    if (attachmentFile && attachmentFile.size > 0) {
      updatePayload.attachment_url = await uploadToUserFiles(attachmentFile, user.id)
    } else if (formData.get("removeAttachment")) {
      updatePayload.attachment_url = null
    }

    await pb.collection("health_records").update(id, updatePayload)
    revalidatePath("/dashboard/health-records")
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to update health record" }
  }
}

export async function deleteHealthRecord(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    await pb.collection("health_records").delete(id)
    revalidatePath("/dashboard/health-records")
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to delete health record" }
  }
}
