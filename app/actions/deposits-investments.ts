"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { revalidatePath } from "next/cache"
import { notifyNomineesAboutFinanceUpdate } from "./nominee-notifications"

export async function getDepositsInvestments(userId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const records = await pb
      .collection("deposits_investments")
      .getFullList({ filter: `user_id = "${userId}"`, sort: "-created" })
    return { success: true, data: records }
  } catch (e: any) {
    console.error("Error fetching deposits and investments:", e)
    return { success: false, error: "Failed to fetch deposits and investments" }
  }
}

export async function getDepositsInvestmentsStats(userId?: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = userId ?? (await getUserFromCookie())?.id
    const filter = user ? `user_id = "${user}"` : undefined
    const records = await pb.collection("deposits_investments").getFullList({ filter, fields: "amount" })
    const totalAmount = records.reduce((sum, item) => sum + ((item.amount as number) || 0), 0)
    return { success: true, data: { totalAmount, count: records.length } }
  } catch (e: any) {
    console.error("Error fetching deposits and investments stats:", e)
    return { success: false, error: "Failed to fetch stats" }
  }
}

export async function addDepositInvestment(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const rawAmount = Number.parseFloat(formData.get("amount") as string)
    const amount = Math.round(rawAmount * 100) / 100
    const expectedReturnsRaw = formData.get("expectedReturns")
    const expectedReturns = expectedReturnsRaw
      ? Math.round(Number.parseFloat(expectedReturnsRaw as string) * 100) / 100
      : null

    // Upload file to user_files first
    let attachmentUrl: string | null = null
    const attachmentFile = formData.get("attachment") as File
    if (attachmentFile && attachmentFile.size > 0) {
      const fd = new FormData()
      fd.append("user_id", user.id)
      fd.append("file", attachmentFile, attachmentFile.name)
      const fileRecord = await pb.collection("user_files").create(fd)
      const rawFile = fileRecord.file
      const filename = Array.isArray(rawFile) ? rawFile[0] : rawFile
      if (filename) {
        const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
        attachmentUrl = `${pbUrl}/api/files/${fileRecord.collectionId}/${fileRecord.id}/${encodeURIComponent(filename)}`
      }
    }

    const record = await pb.collection("deposits_investments").create({
      user_id: user.id,
      name: formData.get("name") as string,
      amount,
      investment_type: formData.get("investmentType") as string,
      description: (formData.get("description") as string) || null,
      paid_to: (formData.get("paidTo") as string) || null,
      date: formData.get("date") as string,
      maturity_date: (formData.get("maturityDate") as string) || null,
      interest_rate: formData.get("interestRate") ? Number.parseFloat(formData.get("interestRate") as string) : null,
      expected_returns: expectedReturns,
      status: (formData.get("status") as string) || "Active",
      attachment_url: attachmentUrl,
      nominee_access: (formData.get("nominee_access") as string) || "immediate",
      access_date: (formData.get("access_date") as string) || null,
    })
    
    // Notify nominees with immediate access
    const name = formData.get("name") as string
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: name,
      itemType: "deposit/investment",
      action: "added",
      category: "Finance",
      dashboardPath: "/dashboard/deposits-investments",
    })

    revalidatePath("/dashboard/deposits-investments")
    return { success: true, data: record }
  } catch (e: any) {
    console.error("Error adding deposit/investment:", e)
    return { success: false, error: e.message ?? "Failed to add deposit/investment" }
  }
}

export async function updateDepositInvestment(id: string, formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    // Upload new file to user_files if provided
    let attachmentUrl: string | null | undefined = undefined
    const attachmentFile = formData.get("attachment") as File
    if (attachmentFile && attachmentFile.size > 0) {
      const fd = new FormData()
      fd.append("user_id", user.id)
      fd.append("file", attachmentFile, attachmentFile.name)
      const fileRecord = await pb.collection("user_files").create(fd)
      const rawFile = fileRecord.file
      const filename = Array.isArray(rawFile) ? rawFile[0] : rawFile
      if (filename) {
        const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
        attachmentUrl = `${pbUrl}/api/files/${fileRecord.collectionId}/${fileRecord.id}/${encodeURIComponent(filename)}`
      }
    } else if (formData.get("removeAttachment")) {
      attachmentUrl = null
    }

    const updateData: Record<string, unknown> = {
      name: formData.get("name") as string,
      amount: Math.round(Number.parseFloat(formData.get("amount") as string) * 100) / 100,
      investment_type: formData.get("investmentType") as string,
      description: (formData.get("description") as string) || null,
      paid_to: (formData.get("paidTo") as string) || null,
      date: formData.get("date") as string,
      maturity_date: (formData.get("maturityDate") as string) || null,
      interest_rate: formData.get("interestRate") ? Number.parseFloat(formData.get("interestRate") as string) : null,
      expected_returns: formData.get("expectedReturns")
        ? Math.round(Number.parseFloat(formData.get("expectedReturns") as string) * 100) / 100
        : null,
      status: formData.get("status") as string,
      nominee_access: (formData.get("nominee_access") as string) || "immediate",
      access_date: (formData.get("access_date") as string) || null,
    }

    if (attachmentUrl !== undefined) updateData.attachment_url = attachmentUrl

    const record = await pb.collection("deposits_investments").update(id, updateData)
    
    // Notify nominees with immediate access
    const name = formData.get("name") as string
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: name,
      itemType: "deposit/investment",
      action: "updated",
      category: "Finance",
      dashboardPath: "/dashboard/deposits-investments",
    })
    
    revalidatePath("/dashboard/deposits-investments")
    return { success: true, data: record }
  } catch (e: any) {
    console.error("Error updating deposit/investment:", e)
    return { success: false, error: e.message ?? "Failed to update deposit/investment" }
  }
}

export async function deleteDepositInvestment(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    await pb.collection("deposits_investments").delete(id)
    revalidatePath("/dashboard/deposits-investments")
    return { success: true }
  } catch (e: any) {
    console.error("Error deleting deposit/investment:", e)
    return { success: false, error: e.message ?? "Failed to delete deposit/investment" }
  }
}

export async function getDepositInvestmentById(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const record = await pb.collection("deposits_investments").getOne(id)
    return { success: true, data: record }
  } catch (e: any) {
    console.error("Error fetching deposit/investment:", e)
    return { success: false, error: e.message ?? "Record not found" }
  }
}
