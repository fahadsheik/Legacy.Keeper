"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { revalidatePath } from "next/cache"

/**
 * Create an internal notification for a user
 * This is used when the recipient is an existing user in the system
 */
export async function createInternalNotification({
  userId,
  title,
  message,
  type,
  data = {},
}: {
  userId: string
  title: string
  message: string
  type: "invitation_received" | "role_assigned" | "access_granted" | "access_request" | "system" | "alert"
  data?: Record<string, any>
}) {
  try {
    const pb = await getAuthenticatedPocketBase()

    const notification = await pb.collection("notifications").create({
      user_id: userId,
      title,
      message,
      type,
      is_read: false,
      data: JSON.stringify(data),
      created_at: new Date().toISOString(),
    })

    revalidatePath("/dashboard")
    revalidatePath("/dashboard/notifications")
    return { success: true, data: notification }
  } catch (e: any) {
    console.error("Error creating internal notification:", e)
    return { success: false, error: e.message ?? "Failed to create notification" }
  }
}

/**
 * Check if a user exists by email and return their user ID
 */
export async function getUserByEmail(email: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const users = await pb.collection("users").getFullList({
      filter: `email = "${email}"`,
    })

    if (users.length > 0) {
      return { exists: true, userId: users[0].id, user: users[0] }
    }

    return { exists: false, userId: null, user: null }
  } catch (e: any) {
    console.error("Error checking user existence:", e)
    return { exists: false, userId: null, user: null }
  }
}

/**
 * Send nominee invitation notification (internal + email)
 * If user exists internally, create notification
 */
export async function notifyNomineeInvitation({
  nomineeEmail,
  nomineeName,
  nomineeId,
  inviterName,
  invitationToken,
}: {
  nomineeEmail: string
  nomineeName: string
  nomineeId: string
  inviterName: string
  invitationToken: string
}) {
  try {
    const { exists, userId } = await getUserByEmail(nomineeEmail)

    if (exists && userId) {
      const invitationLink = `/nominee-onboarding?token=${invitationToken}`
      await createInternalNotification({
        userId,
        title: "Nominee Invitation",
        message: `${inviterName} has nominated you as their nominee on Legacy Keeper.`,
        type: "invitation_received",
        data: {
          invitationLink,
          nomineeId,
          inviterName,
          invitationToken,
          role: "nominee",
        },
      })
      return { success: true, internalNotificationSent: true }
    }

    return { success: true, internalNotificationSent: false }
  } catch (e: any) {
    console.error("Error notifying nominee:", e)
    return { success: false, error: e.message }
  }
}

/**
 * Send trustee invitation notification (internal + email)
 * If user exists internally, create notification
 */
export async function notifyTrusteeInvitation({
  trusteeEmail,
  trusteeName,
  trusteeId,
  inviterName,
  invitationToken,
  approvalType,
}: {
  trusteeEmail: string
  trusteeName: string
  trusteeId: string
  inviterName: string
  invitationToken: string
  approvalType: string
}) {
  try {
    const { exists, userId } = await getUserByEmail(trusteeEmail)

    if (exists && userId) {
      const invitationLink = `/trustee-onboarding?token=${invitationToken}`
      await createInternalNotification({
        userId,
        title: "Trustee Invitation",
        message: `${inviterName} has invited you to be their trustee.`,
        type: "invitation_received",
        data: {
          invitationLink,
          trusteeId,
          inviterName,
          invitationToken,
          approvalType,
          role: "trustee",
        },
      })
      return { success: true, internalNotificationSent: true }
    }

    return { success: true, internalNotificationSent: false }
  } catch (e: any) {
    console.error("Error notifying trustee:", e)
    return { success: false, error: e.message }
  }
}

/**
 * Notify user when their nominee/trustee invitation is accepted
 */
export async function notifyInvitationAccepted({
  inviterUserId,
  acceptedByName,
  acceptedByEmail,
  role,
  recordId,
}: {
  inviterUserId: string
  acceptedByName: string
  acceptedByEmail: string
  role: "nominee" | "trustee"
  recordId: string
}) {
  try {
    await createInternalNotification({
      userId: inviterUserId,
      title: `${role === "nominee" ? "Nominee" : "Trustee"} Invitation Accepted`,
      message: `${acceptedByName} (${acceptedByEmail}) has accepted your ${role} invitation.`,
      type: "role_assigned",
      data: {
        role,
        recordId,
        acceptedByName,
        acceptedByEmail,
        action: "accepted",
      },
    })
    return { success: true }
  } catch (e: any) {
    console.error("Error notifying invitation accepted:", e)
    return { success: false, error: e.message }
  }
}

/**
 * Notify user when their nominee/trustee invitation is rejected
 */
export async function notifyInvitationRejected({
  inviterUserId,
  rejectedByName,
  rejectedByEmail,
  role,
  recordId,
  reason,
}: {
  inviterUserId: string
  rejectedByName: string
  rejectedByEmail: string
  role: "nominee" | "trustee"
  recordId: string
  reason?: string
}) {
  try {
    await createInternalNotification({
      userId: inviterUserId,
      title: `${role === "nominee" ? "Nominee" : "Trustee"} Invitation Rejected`,
      message: `${rejectedByName} (${rejectedByEmail}) has rejected your ${role} invitation.${reason ? ` Reason: ${reason}` : ""}`,
      type: "alert",
      data: {
        role,
        recordId,
        rejectedByName,
        rejectedByEmail,
        action: "rejected",
        reason,
      },
    })
    return { success: true }
  } catch (e: any) {
    console.error("Error notifying invitation rejected:", e)
    return { success: false, error: e.message }
  }
}

/**
 * Notify trustee about pending access request
 */
export async function notifyTrusteeAccessRequest({
  trusteeUserId,
  collectionName,
  recordId,
  requestId,
  ownerName,
}: {
  trusteeUserId: string
  collectionName: string
  recordId: string
  requestId: string
  ownerName: string
}) {
  try {
    await createInternalNotification({
      userId: trusteeUserId,
      title: "Access Request Pending",
      message: `A new access request requires your approval for ${ownerName}'s ${collectionName}.`,
      type: "access_request",
      data: {
        requestId,
        collectionName,
        recordId,
        ownerName,
        actionUrl: `/dashboard/access-requests?id=${requestId}`,
      },
    })
    return { success: true }
  } catch (e: any) {
    console.error("Error notifying trustee access request:", e)
    return { success: false, error: e.message }
  }
}

/**
 * Notify admin about trustee-approved access request
 */
export async function notifyAdminAccessRequest({
  adminUserId,
  collectionName,
  recordId,
  requestId,
  ownerName,
  trusteeName,
}: {
  adminUserId: string
  collectionName: string
  recordId: string
  requestId: string
  ownerName: string
  trusteeName: string
}) {
  try {
    await createInternalNotification({
      userId: adminUserId,
      title: "Access Request - Admin Approval Required",
      message: `Trustee ${trusteeName} has approved an access request for ${ownerName}'s ${collectionName}. Your approval is required.`,
      type: "access_request",
      data: {
        requestId,
        collectionName,
        recordId,
        ownerName,
        trusteeName,
        actionUrl: `/operations/access-requests?id=${requestId}`,
      },
    })
    return { success: true }
  } catch (e: any) {
    console.error("Error notifying admin access request:", e)
    return { success: false, error: e.message }
  }
}

/**
 * Notify nominees when access is granted
 */
export async function notifyNomineesAccessGranted({
  ownerUserId,
  collectionName,
  recordId,
}: {
  ownerUserId: string
  collectionName: string
  recordId: string
}) {
  try {
    const pb = await getAuthenticatedPocketBase()

    // Get all accepted nominees for this user
    const nominees = await pb.collection("nominees").getFullList({
      filter: `user_id = "${ownerUserId}" && status = "accepted"`,
    })

    const results = []
    for (const nominee of nominees) {
      const { exists, userId } = await getUserByEmail(nominee.email)
      if (exists && userId) {
        const result = await createInternalNotification({
          userId,
          title: "New Information Available",
          message: `You have been granted access to new information in ${collectionName}.`,
          type: "access_granted",
          data: {
            collectionName,
            recordId,
            viewUrl: "/nominee-view",
          },
        })
        results.push(result)
      }
    }

    return { success: true, notificationsSent: results.length }
  } catch (e: any) {
    console.error("Error notifying nominees access granted:", e)
    return { success: false, error: e.message }
  }
}

/**
 * Get all notifications for current user with role context
 */
export async function getNotificationsWithRoleContext() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false, data: [] }

    // Get user's roles
    const userRoles = await pb.collection("user_roles").getFullList({
      filter: `user_id = "${user.id}"`,
      expand: "role_id",
    })

    const roles = userRoles.map((ur: any) => ({
      name: ur.expand?.role_id?.name,
      relatedUserId: ur.related_user_id,
    }))

    // Get notifications
    const notifications = await pb.collection("notifications").getFullList({
      filter: `user_id = "${user.id}"`,
      sort: "-created",
    })

    const formattedNotifications = notifications.map((n: any) => {
      let data: any = {}
      try {
        data = typeof n.data === "string" ? JSON.parse(n.data) : (n.data ?? {})
      } catch {}

      return {
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        createdAt: n.created_at ?? n.created,
        read: n.is_read ?? false,
        data,
      }
    })

    return {
      success: true,
      data: formattedNotifications,
      roles,
    }
  } catch (e: any) {
    console.error("Error getting notifications with role context:", e)
    return { success: false, data: [], roles: [] }
  }
}

/**
 * Bulk mark notifications as read by type
 */
export async function markNotificationsByTypeAsRead(type: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) return { success: false }

    const unread = await pb.collection("notifications").getFullList({
      filter: `user_id = "${user.id}" && type = "${type}" && is_read = false`,
    })

    await Promise.all(
      unread.map((n: any) =>
        pb.collection("notifications").update(n.id, { is_read: true })
      )
    )

    revalidatePath("/dashboard")
    revalidatePath("/dashboard/notifications")
    return { success: true, count: unread.length }
  } catch (e: any) {
    console.error("Error marking notifications as read:", e)
    return { success: false, error: e.message }
  }
}
