"use server"

import { revalidatePath } from "next/cache"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

interface AddHealthConditionParams {
  healthRecordId: string
  conditionName: string
  doctorName: string | null
  visitDate: string | null
  description: string | null
  attachmentUrl: string | null
}

export async function addHealthCondition({
  healthRecordId,
  conditionName,
  doctorName,
  visitDate,
  description,
  attachmentUrl,
}: AddHealthConditionParams) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) throw new Error("Not authenticated")

    await pb.collection("health_conditions").create({
      health_record_id: healthRecordId,
      condition_name: conditionName,
      doctor_name: doctorName,
      visit_date: visitDate,
      description,
      attachment_url: attachmentUrl,
    })

    revalidatePath(`/dashboard/health-records/${healthRecordId}`)
  } catch (e: any) {
    throw new Error(e.message ?? "Failed to add health condition")
  }
}

export async function getHealthConditions(healthRecordId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const records = await pb
      .collection("health_conditions")
      .getFullList({ filter: `health_record_id = "${healthRecordId}"`, sort: "-created" })
    return records
  } catch (e: any) {
    console.error("Error fetching health conditions:", e)
    return []
  }
}

export async function getHealthConditionById(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated", data: null }

    const record = await pb.collection("health_conditions").getOne(id)
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Health condition not found", data: null }
  }
}

export async function deleteHealthCondition(id: string, healthRecordId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    await pb.collection("health_conditions").delete(id)
    revalidatePath(`/dashboard/health-records/${healthRecordId}`)
  } catch (e: any) {
    throw new Error(e.message ?? "Failed to delete health condition")
  }
}

export async function updateHealthCondition(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const id = formData.get("id") as string
    const healthRecordId = formData.get("health_record_id") as string

    const data = {
      condition_name: formData.get("condition_name") as string,
      doctor_name: (formData.get("doctor_name") as string) || null,
      visit_date: (formData.get("visit_date") as string) || null,
      description: (formData.get("description") as string) || null,
      attachment_url: (formData.get("attachment_url") as string) || null,
    }

    const record = await pb.collection("health_conditions").update(id, data)
    revalidatePath(`/dashboard/health-records/${healthRecordId}`)
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to update health condition" }
  }
}
