"use server"

import { revalidatePath } from "next/cache"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { v4 as uuidv4 } from "uuid"
import { sendTrusteeInvitationEmail } from "./send-trustee-invitation-email"

export async function addTrustee(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "User not authenticated" }

    // Validate user profile exists
    try {
      await pb.collection("users").getOne(user.id)
    } catch {
      return { error: "User profile not found. Please contact support or try logging out and back in." }
    }

    // Extract form data
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const relationship = formData.get("relationship") as string
    const phone = formData.get("phone") as string
    const approvalType = formData.get("approvalType") as string
    const profilePhoto = formData.get("profilePhoto") as File
    const governmentId = formData.get("governmentId") as File

    if (!name || !email || !relationship || !phone || !approvalType) {
      return { error: "Missing required fields" }
    }

    // Generate invitation token
    const invitationToken = uuidv4()
    const now = new Date().toISOString()

    // Build FormData for PocketBase file upload
    const pbFormData = new FormData()
    pbFormData.append("user_id", user.id)
    pbFormData.append("name", name)
    pbFormData.append("email", email)
    pbFormData.append("relationship", relationship)
    pbFormData.append("phone", phone)
    pbFormData.append("approval_type", approvalType)
    pbFormData.append("status", "pending")
    pbFormData.append("invitation_token", invitationToken)
    pbFormData.append("invitation_sent_at", now)

    if (profilePhoto && profilePhoto.size > 0) {
      pbFormData.append("profile_photo_url", profilePhoto)
    }
    if (governmentId && governmentId.size > 0) {
      pbFormData.append("government_id_url", governmentId)
    }

    const data = await pb.collection("trustees").create(pbFormData)

    // Send internal notification if trustee user exists in system
    const { notifyTrusteeInvitation } = await import("./internal-notifications")
    await notifyTrusteeInvitation({
      trusteeEmail: email,
      trusteeName: name,
      trusteeId: data.id,
      inviterName: user.name || user.email || "A Legacy Keeper user",
      invitationToken,
      approvalType,
    })

    // Send invitation email
    try {
      await sendTrusteeInvitationEmail({
        trusteeId: data.id,
        trusteeName: name,
        trusteeEmail: email,
        inviterName: user.name || user.email || "A Legacy Keeper user",
        invitationToken,
        approvalType,
      })
    } catch (emailError) {
      console.error("Error sending trustee invitation email:", emailError)
      // Non-fatal: email failure should not block trustee creation
    }

    revalidatePath("/dashboard/trustees")
    revalidatePath("/dashboard")
    return { data }
  } catch (error: any) {
    console.error("Error in addTrustee:", error)
    return { error: error.message ?? "An unexpected error occurred" }
  }
}

export async function updateTrustee(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "User not authenticated" }

    const id = formData.get("id") as string
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const relationship = formData.get("relationship") as string
    const phone = formData.get("phone") as string
    const approvalType = formData.get("approvalType") as string
    const profilePhoto = formData.get("profilePhoto") as File
    const governmentId = formData.get("governmentId") as File

    if (!id || !name || !email || !relationship || !phone || !approvalType) {
      return { error: "Missing required fields" }
    }

    // Verify ownership
    const existing = await pb.collection("trustees").getOne(id)
    if (existing.user_id !== user.id) {
      return { error: "Unauthorized" }
    }

    const pbFormData = new FormData()
    pbFormData.append("name", name)
    pbFormData.append("email", email)
    pbFormData.append("relationship", relationship)
    pbFormData.append("phone", phone)
    pbFormData.append("approval_type", approvalType)

    if (profilePhoto && profilePhoto.size > 0) {
      pbFormData.append("profile_photo_url", profilePhoto)
    }
    if (governmentId && governmentId.size > 0) {
      pbFormData.append("government_id_url", governmentId)
    }

    const data = await pb.collection("trustees").update(id, pbFormData)

    revalidatePath("/dashboard/trustees")
    revalidatePath("/dashboard")
    return { data }
  } catch (error: any) {
    console.error("Error in updateTrustee:", error)
    return { error: error.message ?? "An unexpected error occurred" }
  }
}

export async function deleteTrustee(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "User not authenticated" }

    // Fetch the trustee record first to verify ownership
    const trustee = await pb.collection("trustees").getOne(id)
    if (trustee.user_id !== user.id) {
      return { error: "Trustee not found" }
    }

    // Delete related notifications
    try {
      const notifs = await pb
        .collection("notifications")
        .getFullList({ filter: `type = "invitation_received"` })
      for (const n of notifs) {
        if (n.data?.trusteeId === id) {
          await pb.collection("notifications").delete(n.id)
        }
      }
    } catch {
      // Non-fatal
    }

    // Remove trustee role from user_roles
    try {
      const roles = await pb
        .collection("roles")
        .getFullList({ filter: `name = "trustee"` })
      if (roles.length > 0 && trustee.trustee_id) {
        const userRoles = await pb.collection("user_roles").getFullList({
          filter: `user_id = "${trustee.trustee_id}" && related_user_id = "${user.id}" && role_id = "${roles[0].id}"`,
        })
        for (const ur of userRoles) {
          await pb.collection("user_roles").delete(ur.id)
        }
      }
    } catch {
      // Non-fatal
    }

    await pb.collection("trustees").delete(id)

    revalidatePath("/dashboard/trustees")
    revalidatePath("/dashboard")
    return { success: true }
  } catch (error: any) {
    console.error("Error in deleteTrustee:", error)
    return { error: error.message ?? "An unexpected error occurred" }
  }
}

export async function getTrustees() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "User not authenticated" }

    const data = await pb
      .collection("trustees")
      .getFullList({ filter: `user_id = "${user.id}"`, sort: "-created" })

    return { data }
  } catch (error: any) {
    console.error("Error in getTrustees:", error)
    return { error: error.message ?? "An unexpected error occurred" }
  }
}

export async function getTrusteeCount() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { error: "User not authenticated" }

    const result = await pb
      .collection("trustees")
      .getList(1, 1, { filter: `user_id = "${user.id}"` })

    return { count: result.totalItems }
  } catch (error: any) {
    console.error("Error in getTrusteeCount:", error)
    return { error: error.message ?? "An unexpected error occurred" }
  }
}

// Get trustee details for onboarding using current user session
export async function getTrusteeOnboardingDetailsFromSession() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "User not authenticated" }

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `email = "${user.email}"` })

    if (trustees.length === 0) {
      return { success: false, error: "Trustee not found. You may not have been invited as a trustee." }
    }

    const trustee = trustees[0]

    let inviterData: any = null
    try {
      inviterData = await pb.collection("users").getOne(trustee.user_id)
    } catch {
      // Continue without inviter data
    }

    return {
      success: true,
      data: {
        id: trustee.id,
        name: trustee.name,
        email: trustee.email,
        relationship: trustee.relationship,
        phone: trustee.phone,
        profilePhotoUrl: trustee.profile_photo_url || null,
        status: trustee.status,
        invitationToken: trustee.invitation_token,
        inviter: {
          name: inviterData?.name || "Legacy Keeper User",
          email: inviterData?.email || "",
          profilePhotoUrl: inviterData?.government_id_url || null,
        },
      },
    }
  } catch (error: any) {
    console.error("Error in getTrusteeOnboardingDetailsFromSession:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Get trustee details for onboarding (legacy email-based method)
export async function getTrusteeOnboardingDetails(email: string) {
  try {
    const pb = await getAuthenticatedPocketBase()

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `email = "${email}"` })

    if (trustees.length === 0) {
      return { success: false, error: "Trustee not found or invalid email" }
    }

    const trustee = trustees[0]

    let inviterData: any = null
    try {
      inviterData = await pb.collection("users").getOne(trustee.user_id)
    } catch {
      // Continue without inviter data
    }

    return {
      success: true,
      data: {
        id: trustee.id,
        name: trustee.name,
        email: trustee.email,
        relationship: trustee.relationship,
        phone: trustee.phone,
        profilePhotoUrl: trustee.profile_photo_url || null,
        inviter: {
          name: inviterData?.name || "Legacy Keeper User",
          email: inviterData?.email || "",
          profilePhotoUrl: inviterData?.government_id_url || null,
        },
      },
    }
  } catch (error: any) {
    console.error("Error in getTrusteeOnboardingDetails:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Accept trustee invitation
export async function acceptTrusteeInvitation(token: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "User not authenticated" }

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `invitation_token = "${token}" && email = "${user.email}"` })

    if (trustees.length === 0) {
      return { success: false, error: "Invalid invitation token or you're not authorized to accept this invitation" }
    }

    const trustee = trustees[0]

    if (trustee.status !== "pending") {
      return { success: false, error: `Invitation already ${trustee.status}` }
    }

    const now = new Date().toISOString()

    const updatedTrustee = await pb.collection("trustees").update(trustee.id, {
      status: "accepted",
      approval_type: "accepted",
      invitation_responded_at: now,
      invitation_token: null,
    })

    // Delete related notifications
    try {
      const notifs = await pb.collection("notifications").getFullList({
        filter: `user_id = "${user.id}" && type = "invitation_received"`,
      })
      for (const n of notifs) {
        if (n.data?.trusteeId === trustee.id) {
          await pb.collection("notifications").delete(n.id)
        }
      }
    } catch {
      // Non-fatal
    }

    // Assign trustee role
    try {
      const roles = await pb.collection("roles").getFullList({ filter: `name = "trustee"` })
      if (roles.length > 0) {
        await pb.collection("user_roles").create({
          user_id: user.id,
          role_id: roles[0].id,
          related_user_id: trustee.user_id,
        })
      }
    } catch (e: any) {
      console.warn("Trustee invitation accepted but role assignment failed:", e.message)
    }

    // Notify inviter
    try {
      await pb.collection("notifications").create({
        user_id: trustee.user_id,
        title: "Trustee Invitation Accepted",
        message: `${trustee.name} (${trustee.email}) has accepted your trustee invitation.`,
        type: "invitation_received",
        data: {
          trusteeId: trustee.id,
          trusteeName: trustee.name,
          trusteeEmail: trustee.email,
          action: "accepted",
        },
      })
    } catch {
      // Non-fatal
    }

    return { success: true, data: updatedTrustee }
  } catch (error: any) {
    console.error("Error in acceptTrusteeInvitation:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Reject trustee invitation
export async function rejectTrusteeInvitation(token: string, reason?: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "User not authenticated" }

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `invitation_token = "${token}" && email = "${user.email}"` })

    if (trustees.length === 0) {
      return { success: false, error: "Invalid invitation token or you're not authorized to reject this invitation" }
    }

    const trustee = trustees[0]

    if (trustee.status !== "pending") {
      return { success: false, error: `Invitation already ${trustee.status}` }
    }

    const now = new Date().toISOString()

    const updatedTrustee = await pb.collection("trustees").update(trustee.id, {
      status: "rejected",
      approval_type: "rejected",
      invitation_responded_at: now,
      invitation_token: null,
      ...(reason ? { rejection_reason: reason } : {}),
    })

    // Delete related notifications
    try {
      const notifs = await pb.collection("notifications").getFullList({
        filter: `user_id = "${user.id}" && type = "invitation_received"`,
      })
      for (const n of notifs) {
        if (n.data?.trusteeId === trustee.id) {
          await pb.collection("notifications").delete(n.id)
        }
      }
    } catch {
      // Non-fatal
    }

    // Notify inviter
    try {
      await pb.collection("notifications").create({
        user_id: trustee.user_id,
        title: "Trustee Invitation Rejected",
        message: `${trustee.name} (${trustee.email}) has rejected your trustee invitation.`,
        type: "invitation_received",
        data: {
          trusteeId: trustee.id,
          trusteeName: trustee.name,
          trusteeEmail: trustee.email,
          action: "rejected",
        },
      })
    } catch {
      // Non-fatal
    }

    return { success: true, data: updatedTrustee }
  } catch (error: any) {
    console.error("Error in rejectTrusteeInvitation:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Accept trustee invitation by token only — no user session required
// Used when the trustee may not have an account yet
export async function acceptTrusteeInvitationByToken(token: string) {
  try {
    const pb = await getAuthenticatedPocketBase()

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `invitation_token = "${token}"` })

    if (trustees.length === 0) {
      return { success: false, error: "Invalid or expired invitation token" }
    }

    const trustee = trustees[0]

    if (trustee.status !== "pending") {
      return { success: false, error: `Invitation already ${trustee.status}` }
    }

    const now = new Date().toISOString()

    const updatedTrustee = await pb.collection("trustees").update(trustee.id, {
      status: "accepted",
      approval_type: trustee.approval_type || "accepted",
      invitation_responded_at: now,
      // Keep invitation_token so the trustee hub can still look up by token
    })

    // Try to assign trustee role if the user already has an account
    try {
      const trusteeUsers = await pb
        .collection("users")
        .getFullList({ filter: `email = "${trustee.email}"` })
      if (trusteeUsers.length > 0) {
        const roles = await pb.collection("roles").getFullList({ filter: `name = "trustee"` })
        if (roles.length > 0) {
          await pb.collection("user_roles").create({
            user_id: trusteeUsers[0].id,
            role_id: roles[0].id,
            related_user_id: trustee.user_id,
          })
        }
      }
    } catch {
      // Non-fatal — role can be assigned when they register/login
    }

    // Notify inviter
    try {
      await pb.collection("notifications").create({
        user_id: trustee.user_id,
        title: "Trustee Invitation Accepted",
        message: `${trustee.name} (${trustee.email}) has accepted your trustee invitation.`,
        type: "invitation_received",
        data: {
          trusteeId: trustee.id,
          trusteeName: trustee.name,
          trusteeEmail: trustee.email,
          action: "accepted",
        },
      })
    } catch {
      // Non-fatal
    }

    return { success: true, data: updatedTrustee }
  } catch (error: any) {
    console.error("Error in acceptTrusteeInvitationByToken:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Reject trustee invitation by token only — no user session required
export async function rejectTrusteeInvitationByToken(token: string, reason?: string) {
  try {
    const pb = await getAuthenticatedPocketBase()

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `invitation_token = "${token}"` })

    if (trustees.length === 0) {
      return { success: false, error: "Invalid or expired invitation token" }
    }

    const trustee = trustees[0]

    if (trustee.status !== "pending") {
      return { success: false, error: `Invitation already ${trustee.status}` }
    }

    const now = new Date().toISOString()

    const updatedTrustee = await pb.collection("trustees").update(trustee.id, {
      status: "rejected",
      invitation_responded_at: now,
      invitation_token: null,
      ...(reason ? { rejection_reason: reason } : {}),
    })

    // Notify inviter
    try {
      await pb.collection("notifications").create({
        user_id: trustee.user_id,
        title: "Trustee Invitation Rejected",
        message: `${trustee.name} (${trustee.email}) has rejected your trustee invitation.`,
        type: "invitation_received",
        data: {
          trusteeId: trustee.id,
          trusteeName: trustee.name,
          trusteeEmail: trustee.email,
          action: "rejected",
        },
      })
    } catch {
      // Non-fatal
    }

    return { success: true, data: updatedTrustee }
  } catch (error: any) {
    console.error("Error in rejectTrusteeInvitationByToken:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Get trustee hub data by token — no auth required, uses admin PocketBase
export async function getTrusteeHubDataByToken(token: string) {
  try {
    const pb = await getAuthenticatedPocketBase()

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `invitation_token = "${token}" || (status = "accepted" && invitation_token = null)` })

    // Try exact token match first, then fall back to email lookup via stored token
    let trustee = trustees.find(t => t.invitation_token === token)

    // If token was cleared after acceptance, we can't look up by token anymore
    // The confirm page should pass the original token before it's cleared
    if (!trustee) {
      return { success: false, error: "Trustee record not found for this token" }
    }

    let ownerData: any = null
    try {
      ownerData = await pb.collection("users").getOne(trustee.user_id)
    } catch {}

    let nominees: any[] = []
    try {
      nominees = await pb
        .collection("nominees")
        .getFullList({ filter: `user_id = "${trustee.user_id}"`, sort: "-created" })
    } catch {}

    let trusteeUserId: string | null = null
    try {
      const trusteeUsers = await pb
        .collection("users")
        .getFullList({ filter: `email = "${trustee.email}"` })
      if (trusteeUsers.length > 0) trusteeUserId = trusteeUsers[0].id
    } catch {}

    return {
      success: true,
      data: {
        trusteeId: trustee.id,
        trusteeName: trustee.name,
        trusteeEmail: trustee.email,
        approvalType: trustee.approval_type,
        status: trustee.status,
        trusteeUserId,
        owner: {
          id: trustee.user_id,
          name: ownerData?.name || ownerData?.email || "User",
          email: ownerData?.email || "",
        },
        nominees,
      },
    }
  } catch (error: any) {
    console.error("Error in getTrusteeHubDataByToken:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Get trustee hub data by trustee email — used after token is cleared
export async function getTrusteeHubDataByEmail(email: string, ownerId: string) {
  try {
    const pb = await getAuthenticatedPocketBase()

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `email = "${email}" && user_id = "${ownerId}" && status = "accepted"` })

    if (trustees.length === 0) {
      return { success: false, error: "Trustee record not found" }
    }

    const trustee = trustees[0]

    let ownerData: any = null
    try {
      ownerData = await pb.collection("users").getOne(trustee.user_id)
    } catch {}

    let nominees: any[] = []
    try {
      nominees = await pb
        .collection("nominees")
        .getFullList({ filter: `user_id = "${trustee.user_id}"`, sort: "-created" })
    } catch {}

    return {
      success: true,
      data: {
        trusteeId: trustee.id,
        trusteeName: trustee.name,
        trusteeEmail: trustee.email,
        approvalType: trustee.approval_type,
        status: trustee.status,
        owner: {
          id: trustee.user_id,
          name: ownerData?.name || ownerData?.email || "User",
          email: ownerData?.email || "",
        },
        nominees,
      },
    }
  } catch (error: any) {
    console.error("Error in getTrusteeHubDataByEmail:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Get trustee invitation details by token
export async function getTrusteeInvitationByToken(token: string) {
  try {
    const pb = await getAuthenticatedPocketBase()

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `invitation_token = "${token}"` })

    if (trustees.length === 0) {
      return { success: false, error: "Invalid or expired invitation token" }
    }

    const trustee = trustees[0]

    if (trustee.status !== "pending") {
      return {
        success: false,
        error: `This invitation has already been ${trustee.status}`,
        status: trustee.status,
      }
    }

    let inviterData: any = null
    try {
      inviterData = await pb.collection("users").getOne(trustee.user_id)
    } catch {
      // Continue without inviter data
    }

    return {
      success: true,
      data: {
        trustee: {
          id: trustee.id,
          name: trustee.name,
          email: trustee.email,
          relationship: trustee.relationship,
          phone: trustee.phone,
          approval_type: trustee.approval_type,
          status: trustee.status,
          invitation_sent_at: trustee.invitation_sent_at,
        },
        inviter: {
          name: inviterData?.name || inviterData?.email || "Legacy Keeper User",
          email: inviterData?.email || "",
          profilePhotoUrl: inviterData?.profile_photo_url || null,
        },
      },
    }
  } catch (error: any) {
    console.error("Error in getTrusteeInvitationByToken:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Accept trustee invitation using session (current user's email)
export async function acceptTrusteeInvitationFromSession() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "User not authenticated" }

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `email = "${user.email}"` })

    if (trustees.length === 0) {
      return { success: false, error: "Trustee invitation not found for your email" }
    }

    const trustee = trustees[0]

    if (trustee.status && trustee.status !== "pending") {
      return { success: false, error: `Invitation already ${trustee.status}` }
    }

    const now = new Date().toISOString()

    const updatedTrustee = await pb.collection("trustees").update(trustee.id, {
      status: "accepted",
      invitation_responded_at: now,
    })

    // Assign trustee role
    try {
      const roles = await pb.collection("roles").getFullList({ filter: `name = "trustee"` })
      if (roles.length > 0) {
        await pb.collection("user_roles").create({
          user_id: user.id,
          role_id: roles[0].id,
          related_user_id: trustee.user_id,
        })
      }
    } catch (e: any) {
      console.warn("Trustee invitation accepted but role assignment failed:", e.message)
    }

    // Notify inviter
    try {
      await pb.collection("notifications").create({
        user_id: trustee.user_id,
        title: "Trustee Invitation Accepted",
        message: `${trustee.name} (${trustee.email}) has accepted your trustee invitation.`,
        type: "invitation_received",
        data: {
          trusteeId: trustee.id,
          trusteeName: trustee.name,
          trusteeEmail: trustee.email,
          action: "accepted",
        },
      })
    } catch {
      // Non-fatal
    }

    return { success: true, data: updatedTrustee }
  } catch (error: any) {
    console.error("Error in acceptTrusteeInvitationFromSession:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

// Reject trustee invitation using session (current user's email)
export async function rejectTrusteeInvitationFromSession() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, error: "User not authenticated" }

    const trustees = await pb
      .collection("trustees")
      .getFullList({ filter: `email = "${user.email}"` })

    if (trustees.length === 0) {
      return { success: false, error: "Trustee invitation not found for your email" }
    }

    const trustee = trustees[0]

    if (trustee.status && trustee.status !== "pending") {
      return { success: false, error: `Invitation already ${trustee.status}` }
    }

    const now = new Date().toISOString()

    const updatedTrustee = await pb.collection("trustees").update(trustee.id, {
      status: "rejected",
      approval_type: "rejected",
      invitation_responded_at: now,
    })

    // Notify inviter
    try {
      await pb.collection("notifications").create({
        user_id: trustee.user_id,
        title: "Trustee Invitation Rejected",
        message: `${trustee.name} (${trustee.email}) has rejected your trustee invitation.`,
        type: "invitation_received",
        data: {
          trusteeId: trustee.id,
          trusteeName: trustee.name,
          trusteeEmail: trustee.email,
          action: "rejected",
        },
      })
    } catch {
      // Non-fatal
    }

    return { success: true, data: updatedTrustee }
  } catch (error: any) {
    console.error("Error in rejectTrusteeInvitationFromSession:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}
