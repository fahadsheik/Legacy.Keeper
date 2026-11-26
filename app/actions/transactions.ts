"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { revalidatePath } from "next/cache"
import { notifyNomineesAboutFinanceUpdate } from "./nominee-notifications"

export async function getTransactionsForRole(
  sessionUserId: string,
  currentRole: { name: string; relatedUser?: { email: string | null } | null }
) {
  const pb = await getAuthenticatedPocketBase()
  let userId = sessionUserId

  if (currentRole?.name === "nominee" && currentRole.relatedUser?.email) {
    try {
      const records = await pb
        .collection("users")
        .getFullList({ filter: `email = "${currentRole.relatedUser.email}"` })
      if (records.length > 0) userId = records[0].id
    } catch {
      // keep original userId
    }
  }

  try {
    const records = await pb
      .collection("transactions")
      .getFullList({ filter: `user_id = "${userId}"`, sort: "-date" })
    return records
  } catch (e: any) {
    throw new Error(e.message ?? "Failed to fetch transactions")
  }
}

export async function getTransactions(userId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const records = await pb
      .collection("transactions")
      .getFullList({ filter: `user_id = "${userId}"`, sort: "-date" })
    return { success: true, data: records }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to fetch transactions" }
  }
}

export async function addTransaction(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const data = {
      user_id: user.id,
      name: formData.get("name") as string,
      amount: Number.parseFloat(formData.get("amount") as string),
      transaction_type: formData.get("transaction_type") as string,
      payment_mode: (formData.get("payment_mode") as string) || null,
      date: formData.get("date") as string,
      description: (formData.get("description") as string) || null,
      person: (formData.get("person") as string) || null,
      nominee_access: (formData.get("nominee_access") as string) || "immediate",
      access_date: (formData.get("access_date") as string) || null,
    }

    const record = await pb.collection("transactions").create(data)
    
    // Notify nominees with immediate access
    const name = formData.get("name") as string
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: name,
      itemType: "document",
      action: "added",
      category: "Finance",
      dashboardPath: "/dashboard/transactions",
    })
    
    revalidatePath("/dashboard/transactions")
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to add transaction" }
  }
}

export async function updateTransaction(id: string, formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const data = {
      name: formData.get("name") as string,
      amount: Number.parseFloat(formData.get("amount") as string),
      transaction_type: formData.get("transaction_type") as string,
      payment_mode: (formData.get("payment_mode") as string) || null,
      date: formData.get("date") as string,
      description: (formData.get("description") as string) || null,
      person: (formData.get("person") as string) || null,
      nominee_access: (formData.get("nominee_access") as string) || "immediate",
      access_date: (formData.get("access_date") as string) || null,
    }

    const record = await pb.collection("transactions").update(id, data)
    
    // Notify nominees with immediate access
    const name = formData.get("name") as string
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: name,
      itemType: "document",
      action: "updated",
      category: "Finance",
      dashboardPath: "/dashboard/transactions",
    })
    
    revalidatePath("/dashboard/transactions")
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to update transaction" }
  }
}

export async function deleteTransaction(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    await pb.collection("transactions").delete(id)
    revalidatePath("/dashboard/transactions")
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to delete transaction" }
  }
}

export async function getTransactionById(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const record = await pb.collection("transactions").getOne(id)
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Transaction not found" }
  }
}
