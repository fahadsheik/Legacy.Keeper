"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { revalidatePath } from "next/cache"
import { sendMail } from "@/lib/mailer"

/**
 * Create an access request for a restricted entry (after_death or scheduled)
 * Trustee initiates this request, which then goes to admin for approval
 */
export async function createAccessRequest(
  collectionName: string,
  recordId: string,
  requestType: "after_death" | "scheduled" | "hospitalization",
  reason: string
) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    // Get the original record to find the user_id
    const record = await pb.collection(collectionName).getOne(recordId)
    
    // Check if user is a trustee for this user
    const trustees = await pb.collection("trustees").getFullList({
      filter: `user_id = "${record.user_id}" && trustee_email = "${user.email}" && status = "accepted"`,
    })

    const isTrustee = trustees.length > 0

    // If no trustee, check if user is admin
    const isAdmin = user.role === "admin" || user.role === "super_admin"

    if (!isTrustee && !isAdmin) {
      return { success: false, error: "Only trustees or admins can create access requests" }
    }

    const requestData = {
      user_id: record.user_id,
      collection_name: collectionName,
      record_id: recordId,
      request_type: requestType,
      requested_by: user.id,
      requested_by_role: isTrustee ? "trustee" : "admin",
      trustee_approved: isTrustee, // Auto-approve if trustee is requesting
      trustee_approved_by: isTrustee ? user.id : null,
      trustee_approved_at: isTrustee ? new Date().toISOString() : null,
      status: isTrustee ? "trustee_approved" : "pending",
      reason,
    }

    const request = await pb.collection("nominee_access_requests").create(requestData)

    // If trustee approved, notify super admin
    if (isTrustee) {
      await notifySuperAdmin(request.id, collectionName, recordId, reason)
    }

    revalidatePath("/dashboard")
    return { success: true, data: request }
  } catch (e: any) {
    console.error("Error creating access request:", e)
    return { success: false, error: e.message ?? "Failed to create access request" }
  }
}

/**
 * Trustee approves an access request (first step in approval chain)
 */
export async function trusteeApproveAccessRequest(requestId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const request = await pb.collection("nominee_access_requests").getOne(requestId)

    // Verify user is a trustee for this user
    const trustees = await pb.collection("trustees").getFullList({
      filter: `user_id = "${request.user_id}" && trustee_email = "${user.email}" && status = "accepted"`,
    })

    if (trustees.length === 0) {
      return { success: false, error: "Only assigned trustees can approve this request" }
    }

    const updated = await pb.collection("nominee_access_requests").update(requestId, {
      trustee_approved: true,
      trustee_approved_by: user.id,
      trustee_approved_at: new Date().toISOString(),
      status: "trustee_approved",
    })

    // Notify super admin
    await notifySuperAdmin(requestId, request.collection_name, request.record_id, request.reason)

    revalidatePath("/dashboard")
    return { success: true, data: updated }
  } catch (e: any) {
    console.error("Error approving access request:", e)
    return { success: false, error: e.message ?? "Failed to approve access request" }
  }
}

/**
 * Admin/Super Admin approves an access request (final step)
 * This grants access to nominees
 */
export async function adminApproveAccessRequest(requestId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    // Check if user is admin
    if (user.role !== "admin" && user.role !== "super_admin") {
      return { success: false, error: "Only admins can approve access requests" }
    }

    const request = await pb.collection("nominee_access_requests").getOne(requestId)

    // Check if trustee has approved (unless admin is acting as trustee)
    if (!request.trustee_approved && request.requested_by_role !== "admin") {
      return { success: false, error: "Trustee must approve first" }
    }

    // Update the request
    const updated = await pb.collection("nominee_access_requests").update(requestId, {
      admin_approved: true,
      admin_approved_by: user.id,
      admin_approved_at: new Date().toISOString(),
      status: "admin_approved",
    })

    // Update the original record to grant access
    await pb.collection(request.collection_name).update(request.record_id, {
      trustee_approved: true,
      admin_approved: true,
      access_granted_by: user.id,
      access_granted_at: new Date().toISOString(),
    })

    // Notify nominees
    await notifyNominees(request.user_id, request.collection_name, request.record_id)

    // Mark request as completed
    await pb.collection("nominee_access_requests").update(requestId, {
      status: "completed",
    })

    revalidatePath("/dashboard")
    return { success: true, data: updated }
  } catch (e: any) {
    console.error("Error admin approving access request:", e)
    return { success: false, error: e.message ?? "Failed to approve access request" }
  }
}

/**
 * Reject an access request
 */
export async function rejectAccessRequest(requestId: string, rejectionReason: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated" }

    const updated = await pb.collection("nominee_access_requests").update(requestId, {
      status: "rejected",
      reason: rejectionReason,
    })

    revalidatePath("/dashboard")
    return { success: true, data: updated }
  } catch (e: any) {
    console.error("Error rejecting access request:", e)
    return { success: false, error: e.message ?? "Failed to reject access request" }
  }
}

/**
 * Get pending access requests for trustee
 */
export async function getTrusteeAccessRequests() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated", data: [] }

    // Get users where current user is a trustee
    const trustees = await pb.collection("trustees").getFullList({
      filter: `trustee_email = "${user.email}" && status = "accepted"`,
    })

    if (trustees.length === 0) {
      return { success: true, data: [] }
    }

    const userIds = trustees.map((t) => t.user_id)
    const filter = userIds.map((id) => `user_id = "${id}"`).join(" || ")

    const requests = await pb.collection("nominee_access_requests").getFullList({
      filter: `(${filter}) && status = "pending"`,
      sort: "-created",
    })

    return { success: true, data: requests }
  } catch (e: any) {
    console.error("Error fetching trustee access requests:", e)
    return { success: false, error: e.message ?? "Failed to fetch access requests", data: [] }
  }
}

/**
 * Get pending access requests for admin
 */
export async function getAdminAccessRequests() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "Not authenticated", data: [] }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return { success: false, error: "Admin access required", data: [] }
    }

    const requests = await pb.collection("nominee_access_requests").getFullList({
      filter: `status = "trustee_approved"`,
      sort: "-created",
    })

    return { success: true, data: requests }
  } catch (e: any) {
    console.error("Error fetching admin access requests:", e)
    return { success: false, error: e.message ?? "Failed to fetch access requests", data: [] }
  }
}

/**
 * Helper: Notify super admin about trustee approval
 */
async function notifySuperAdmin(requestId: string, collectionName: string, recordId: string, reason: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    
    // Get super admin users
    const admins = await pb.collection("users").getFullList({
      filter: `role = "super_admin"`,
    })

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")
    const approvalUrl = `${appUrl}/operations/access-requests?id=${requestId}`

    for (const admin of admins) {
      if (admin.email) {
        await sendMail({
          to: admin.email,
          subject: "Nominee Access Request - Trustee Approved",
          html: `
            <h2>Nominee Access Request Requires Your Approval</h2>
            <p>A trustee has approved a nominee access request that requires your final approval.</p>
            <p><strong>Collection:</strong> ${collectionName}</p>
            <p><strong>Record ID:</strong> ${recordId}</p>
            <p><strong>Reason:</strong> ${reason}</p>
            <p><a href="${approvalUrl}" style="display: inline-block; padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px;">Review Request</a></p>
          `,
        })
      }
    }
  } catch (e) {
    console.error("Failed to notify super admin:", e)
  }
}

/**
 * Helper: Notify nominees about granted access
 */
async function notifyNominees(userId: string, collectionName: string, recordId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    
    // Get nominees for this user
    const nominees = await pb.collection("nominees").getFullList({
      filter: `user_id = "${userId}" && status = "accepted"`,
    })

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")
    const viewUrl = `${appUrl}/nominee-view`

    for (const nominee of nominees) {
      if (nominee.email) {
        await sendMail({
          to: nominee.email,
          subject: "New Information Available",
          html: `
            <h2>New Information Has Been Shared With You</h2>
            <p>You have been granted access to new information in the ${collectionName} section.</p>
            <p><a href="${viewUrl}" style="display: inline-block; padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px;">View Information</a></p>
          `,
        })
      }
    }
  } catch (e) {
    console.error("Failed to notify nominees:", e)
  }
}
