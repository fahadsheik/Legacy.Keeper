"use server"

import { revalidatePath } from "next/cache"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

export async function getReminders() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "Not authenticated", reminders: [] }

    const records = await pb
      .collection("reminders")
      .getFullList({ filter: `user_id = "${user.id}"`, sort: "-start_date" })

    return { reminders: records, error: null }
  } catch (e: any) {
    return { error: e.message ?? "Failed to fetch reminders", reminders: [] }
  }
}

export async function addReminder(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "Not authenticated", success: false }

    const frequencyRaw = formData.get("frequency") as string
    const frequency = frequencyRaw ? Number.parseInt(frequencyRaw) || null : null

    await pb.collection("reminders").create({
      user_id: user.id,
      reminder_name: formData.get("reminderName") as string,
      category: (formData.get("category") as string) || null,
      start_date: (formData.get("startDate") as string) || null,
      frequency,
      notes: (formData.get("notes") as string) || null,
    })

    revalidatePath("/dashboard/reminders")
    revalidatePath("/dashboard")
    return { success: true, error: null }
  } catch (e: any) {
    return { error: e.message ?? "Failed to add reminder", success: false }
  }
}

export async function updateReminder(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "Not authenticated", success: false }

    const id = formData.get("id") as string
    const frequencyRaw = formData.get("frequency") as string
    const frequency = frequencyRaw ? Number.parseInt(frequencyRaw) || null : null

    await pb.collection("reminders").update(id, {
      reminder_name: formData.get("reminderName") as string,
      category: (formData.get("category") as string) || null,
      start_date: (formData.get("startDate") as string) || null,
      frequency,
      notes: (formData.get("notes") as string) || null,
    })

    revalidatePath("/dashboard/reminders")
    revalidatePath("/dashboard")
    return { success: true, error: null }
  } catch (e: any) {
    return { error: e.message ?? "Failed to update reminder", success: false }
  }
}

export async function deleteReminder(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "Not authenticated", success: false }

    await pb.collection("reminders").delete(id)
    revalidatePath("/dashboard/reminders")
    revalidatePath("/dashboard")
    return { success: true, error: null }
  } catch (e: any) {
    return { error: e.message ?? "Failed to delete reminder", success: false }
  }
}
