"use server"

import { revalidatePath } from "next/cache"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

export async function getDigitalAccounts(userId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const records = await pb
      .collection("digital_accounts")
      .getFullList({ filter: `user_id = "${userId}"`, sort: "-date" })
    return { success: true, data: records }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to fetch digital accounts" }
  }
}

export async function getDigitalAccount(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const record = await pb.collection("digital_accounts").getOne(id)
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to fetch digital account" }
  }
}

export async function addDigitalAccount(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const record = await pb.collection("digital_accounts").create({
      user_id: (formData.get("userId") as string) || user.id,
      account_name: (formData.get("name") as string) || null,
      account_id_no: (formData.get("account_id") as string) || null,
      password_phone: (formData.get("password") as string) || null,
      login_contact: (formData.get("contact_info") as string) || null,
      description: (formData.get("description") as string) || null,
      government_id_url: (formData.get("government_id_url") as string) || null,
      date: (formData.get("date") as string) || new Date().toISOString(),
      nominee_access: (formData.get("nominee_access") as string) || "immediate",
      access_date: (formData.get("access_date") as string) || null,
    })

    revalidatePath("/dashboard/digital-accounts")
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to add digital account" }
  }
}

export async function updateDigitalAccount(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const id = formData.get("id") as string

    const record = await pb.collection("digital_accounts").update(id, {
      account_name: (formData.get("name") as string) || null,
      account_id_no: (formData.get("account_id") as string) || null,
      password_phone: (formData.get("password") as string) || null,
      login_contact: (formData.get("contact_info") as string) || null,
      description: (formData.get("description") as string) || null,
      government_id_url: (formData.get("government_id_url") as string) || null,
      date: (formData.get("date") as string) || undefined,
      nominee_access: (formData.get("nominee_access") as string) || "immediate",
      access_date: (formData.get("access_date") as string) || null,
    })

    revalidatePath("/dashboard/digital-accounts")
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to update digital account" }
  }
}

export async function deleteDigitalAccount(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    await pb.collection("digital_accounts").delete(id)
    revalidatePath("/dashboard/digital-accounts")
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to delete digital account" }
  }
}
