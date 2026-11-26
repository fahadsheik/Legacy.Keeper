"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { revalidatePath } from "next/cache"
import { notifyNomineesAboutFinanceUpdate } from "./nominee-notifications"

export async function getBusinessPlans(
  sessionUserId?: string,
  currentRole?: { name: string; relatedUser?: { email: string | null } | null }
) {
  try {
    const pb = await getAuthenticatedPocketBase()
    let userId = sessionUserId

    if (!userId) {
      const user = await getUserFromCookie()
      if (!user) return { error: "Not authenticated", data: null }
      userId = user.id
    }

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

    const records = await pb
      .collection("business_plans")
      .getFullList({ filter: `user_id = "${userId}"`, sort: "-created" })
    return { data: records, error: null }
  } catch (e: any) {
    console.error("Error fetching business plans:", e)
    return { error: e.message ?? "Failed to fetch business plans", data: null }
  }
}

export async function addBusinessPlan(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "Not authenticated", success: false }

    const businessName = formData.get("businessName") as string
    const businessType = formData.get("businessType") as string
    const investmentAmount = Number.parseFloat(formData.get("investmentAmount") as string)

    if (!businessName || !businessType || isNaN(investmentAmount)) {
      return { error: "Missing required fields", success: false }
    }

    const pbFormData = new FormData()
    pbFormData.append("user_id", user.id)
    pbFormData.append("business_name", businessName)
    pbFormData.append("business_type", businessType)
    pbFormData.append("ownership_percentage", (formData.get("ownershipPercentage") as string) || "")
    pbFormData.append("investment_amount", String(investmentAmount))
    pbFormData.append("succession_plans", (formData.get("successionPlans") as string) || "")
    pbFormData.append("nominee_access", (formData.get("nominee_access") as string) || "immediate")
    if (formData.get("access_date")) {
      pbFormData.append("access_date", formData.get("access_date") as string)
    }

    const file = formData.get("file") as File | null
    if (file && file.size > 0) pbFormData.append("attachment_url", file)

    const record = await pb.collection("business_plans").create(pbFormData)
    
    // Notify nominees with immediate access
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: businessName,
      itemType: "business plan",
      action: "added",
      category: "Financial Planning",
      dashboardPath: "/dashboard/business-plans",
    })
    
    revalidatePath("/dashboard/business-plans")
    return { success: true, error: null, data: record }
  } catch (e: any) {
    console.error("Error adding business plan:", e)
    return { error: e.message ?? "Failed to add business plan", success: false }
  }
}

export async function updateBusinessPlan(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "Not authenticated", success: false }

    const id = formData.get("id") as string
    const businessName = formData.get("businessName") as string
    const businessType = formData.get("businessType") as string
    const investmentAmount = Number.parseFloat(formData.get("investmentAmount") as string)

    if (!id || !businessName || !businessType || isNaN(investmentAmount)) {
      return { error: "Missing required fields", success: false }
    }

    const pbFormData = new FormData()
    pbFormData.append("business_name", businessName)
    pbFormData.append("business_type", businessType)
    pbFormData.append("ownership_percentage", (formData.get("ownershipPercentage") as string) || "")
    pbFormData.append("investment_amount", String(investmentAmount))
    pbFormData.append("succession_plans", (formData.get("successionPlans") as string) || "")
    pbFormData.append("nominee_access", (formData.get("nominee_access") as string) || "immediate")
    if (formData.get("access_date")) {
      pbFormData.append("access_date", formData.get("access_date") as string)
    }

    const file = formData.get("file") as File | null
    if (file && file.size > 0) pbFormData.append("attachment_url", file)

    const record = await pb.collection("business_plans").update(id, pbFormData)
    
    // Notify nominees with immediate access
    await notifyNomineesAboutFinanceUpdate({
      userId: user.id,
      itemTitle: businessName,
      itemType: "business plan",
      action: "updated",
      category: "Financial Planning",
      dashboardPath: "/dashboard/business-plans",
    })
    
    revalidatePath("/dashboard/business-plans")
    return { success: true, error: null, data: record }
  } catch (e: any) {
    console.error("Error updating business plan:", e)
    return { error: e.message ?? "Failed to update business plan", success: false }
  }
}

export async function deleteBusinessPlan(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "Not authenticated", success: false }

    await pb.collection("business_plans").delete(id)
    revalidatePath("/dashboard/business-plans")
    return { success: true, error: null }
  } catch (e: any) {
    console.error("Error deleting business plan:", e)
    return { error: e.message ?? "Failed to delete business plan", success: false }
  }
}

export async function getBusinessPlanById(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "Not authenticated", data: null }

    const record = await pb.collection("business_plans").getOne(id)
    return { data: record, error: null }
  } catch (e: any) {
    console.error("Error fetching business plan:", e)
    return { error: e.message ?? "Record not found", data: null }
  }
}
