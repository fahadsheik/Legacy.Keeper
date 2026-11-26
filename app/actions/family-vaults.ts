"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

export async function getFamilyMembers() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) redirect("/login")

    const records = await pb
      .collection("family_members")
      .getFullList({ filter: `user_id = "${user.id}"`, sort: "-created" })

    // Fetch all documents for this user's family members in one query
    // so the list page can show document names on each card
    let allDocs: any[] = []
    if (records.length > 0) {
      const memberIds = records.map((r: any) => `family_member_id = "${r.id}"`).join(" || ")
      allDocs = await pb
        .collection("family_documents")
        .getFullList({ filter: memberIds, fields: "id,family_member_id,document_title,document_category" })
    }

    // Attach docs to each member record
    const membersWithDocs = records.map((r: any) => ({
      ...r,
      documents: allDocs.filter((d: any) => d.family_member_id === r.id),
    }))

    return { success: true, data: membersWithDocs }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to fetch family members" }
  }
}

export async function getFamilyMember(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) redirect("/login")

    const record = await pb
      .collection("family_members")
      .getFirstListItem(`id = "${id}" && user_id = "${user.id}"`)

    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to fetch family member" }
  }
}

export async function addFamilyMember(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) redirect("/login")

    const record = await pb.collection("family_members").create({
      user_id: user.id,
      member_name: formData.get("memberName") as string,
      relationship: (formData.get("relationship") as string) || null,
      dob: (formData.get("dob") as string) || null,
      gender: (formData.get("gender") as string) || null,
      blood_group: (formData.get("bloodGroup") as string) || null,
      contact_number: (formData.get("contactNumber") as string) || null,
    })

    revalidatePath("/dashboard/family-vaults")
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to add family member" }
  }
}

export async function updateFamilyMember(id: string, formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) redirect("/login")

    const record = await pb.collection("family_members").update(id, {
      member_name: formData.get("memberName") as string,
      relationship: (formData.get("relationship") as string) || null,
      dob: (formData.get("dob") as string) || null,
      gender: (formData.get("gender") as string) || null,
      blood_group: (formData.get("bloodGroup") as string) || null,
      contact_number: (formData.get("contactNumber") as string) || null,
    })

    revalidatePath("/dashboard/family-vaults")
    revalidatePath(`/dashboard/family-vaults/${id}`)
    return { success: true, data: record }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to update family member" }
  }
}

export async function deleteFamilyMember(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) redirect("/login")

    // Delete all documents for this family member first
    const docs = await pb
      .collection("family_documents")
      .getFullList({ filter: `family_member_id = "${id}"` })

    for (const doc of docs) {
      await pb.collection("family_documents").delete(doc.id)
    }

    await pb.collection("family_members").delete(id)
    revalidatePath("/dashboard/family-vaults")
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to delete family member" }
  }
}

export async function getFamilyDocuments(familyMemberId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) redirect("/login")

    // Verify ownership
    await pb
      .collection("family_members")
      .getFirstListItem(`id = "${familyMemberId}" && user_id = "${user.id}"`)

    const records = await pb
      .collection("family_documents")
      .getFullList({ filter: `family_member_id = "${familyMemberId}"`, sort: "-created" })

    return { success: true, data: records }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to fetch family documents" }
  }
}

export async function addFamilyDocument(familyMemberId: string, formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) redirect("/login")

    // Verify ownership
    await pb
      .collection("family_members")
      .getFirstListItem(`id = "${familyMemberId}" && user_id = "${user.id}"`)

    // Build the record data — attachment_url is a pre-uploaded URL string from client
    const attachmentUrl = (formData.get("attachmentUrl") as string) || null

    const recordData: Record<string, unknown> = {
      family_member_id: familyMemberId,
      user_id: user.id,
      document_title: formData.get("documentTitle") as string,
      document_category: (formData.get("documentCategory") as string) || null,
      description: (formData.get("description") as string) || null,
    }

    // document_date must be a valid date string or omitted entirely
    const rawDate = (formData.get("documentDate") as string) || ""
    if (rawDate) recordData.document_date = rawDate

    // Only include attachment_url if we have a value (it may be a file field)
    if (attachmentUrl) recordData.attachment_url = attachmentUrl

    const record = await pb.collection("family_documents").create(recordData)

    revalidatePath(`/dashboard/family-vaults/${familyMemberId}`)
    return { success: true, data: { ...record, attachment_url: attachmentUrl ?? record.attachment_url } }
  } catch (e: any) {
    console.error("addFamilyDocument error:", e)
    return { success: false, error: e.message ?? "Failed to add family document" }
  }
}

export async function updateFamilyDocument(documentId: string, familyMemberId: string, formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) redirect("/login")

    // Verify ownership
    await pb
      .collection("family_members")
      .getFirstListItem(`id = "${familyMemberId}" && user_id = "${user.id}"`)

    const updateData: Record<string, unknown> = {
      user_id: user.id,
      document_title: formData.get("documentTitle") as string,
      document_category: (formData.get("documentCategory") as string) || null,
      document_date: (formData.get("documentDate") as string) || null,
      description: (formData.get("description") as string) || null,
    }
    const newUrl = formData.get("attachmentUrl") as string
    if (newUrl) updateData.attachment_url = newUrl

    const record = await pb.collection("family_documents").update(documentId, updateData)
    revalidatePath(`/dashboard/family-vaults/${familyMemberId}`)
    return { success: true, data: { ...record, attachment_url: newUrl || record.attachment_url } }
  } catch (e: any) {
    console.error("updateFamilyDocument error:", e)
    return { success: false, error: e.message ?? "Failed to update family document" }
  }
}

export async function deleteFamilyDocument(documentId: string, familyMemberId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) redirect("/login")

    // Verify ownership
    await pb
      .collection("family_members")
      .getFirstListItem(`id = "${familyMemberId}" && user_id = "${user.id}"`)

    await pb.collection("family_documents").delete(documentId)
    revalidatePath(`/dashboard/family-vaults/${familyMemberId}`)
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to delete family document" }
  }
}
