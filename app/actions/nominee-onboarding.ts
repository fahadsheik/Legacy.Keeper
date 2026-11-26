"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"

export async function getNomineeDetails(token: string) {
  try {
    const pb = await getAuthenticatedPocketBase()

    const nominees = await pb
      .collection("nominees")
      .getFullList({ filter: `invitation_token = "${token}"` })

    if (nominees.length === 0) {
      return { success: false, error: "Invalid or expired invitation token" }
    }

    const nominee = nominees[0]

    let inviter: any = null
    try {
      inviter = await pb.collection("users").getOne(nominee.user_id)
    } catch {
      // Continue without inviter data
    }

    return {
      success: true,
      data: {
        id: nominee.id,
        name: nominee.name,
        email: nominee.email,
        accessCategories: (() => {
          try {
            const raw = nominee.access_categories
            if (Array.isArray(raw)) return raw
            if (typeof raw === "string") return JSON.parse(raw)
            return []
          } catch { return [] }
        })(),
        inviterName: inviter?.name || inviter?.email || "Unknown",
        inviterEmail: inviter?.email || "Unknown",
        inviterProfileUrl: inviter?.profile_photo_url || null,
      },
    }
  } catch (error: any) {
    console.error("Error in getNomineeDetails:", error)
    return { success: false, error: String(error) }
  }
}

export async function verifyInvitation(token: string, action: "accept" | "reject") {
  try {
    console.log("[verifyInvitation] Called with token:", token, "action:", action)
    const pb = await getAuthenticatedPocketBase()

    const nominees = await pb
      .collection("nominees")
      .getFullList({ filter: `invitation_token = "${token}"` })

    console.log("[verifyInvitation] nominee fetch result:", nominees)

    if (nominees.length === 0) {
      return { success: false, error: "Invalid or expired invitation token" }
    }

    const nominee = nominees[0]
    const now = new Date().toISOString()

    await pb.collection("nominees").update(nominee.id, {
      status: action === "accept" ? "accepted" : "rejected",
      invitation_responded_at: now,
    })

    console.log("[verifyInvitation] nominee updated successfully")

    // If action is 'accept', assign nominee role in user_roles
    if (action === "accept") {
      try {
        const nomineeUsers = await pb
          .collection("users")
          .getFullList({ filter: `email = "${nominee.email}"` })

        console.log("[verifyInvitation] nominee user fetch:", nomineeUsers)

        if (nomineeUsers.length > 0) {
          const roles = await pb
            .collection("roles")
            .getFullList({ filter: `name = "nominee"` })

          console.log("[verifyInvitation] nominee role fetch:", roles)

          if (roles.length > 0) {
            await pb.collection("user_roles").create({
              user_id: nomineeUsers[0].id,
              role_id: roles[0].id,
              related_user_id: nominee.user_id,
            })
            console.log("[verifyInvitation] user_roles insert successful")
          }
        }
      } catch (roleError: any) {
        console.error("[verifyInvitation] Error assigning nominee role:", roleError)
        // Non-fatal: role assignment failure should not block invitation acceptance
      }
    }

    return { success: true, action }
  } catch (error: any) {
    console.error("[verifyInvitation] Error in verifyInvitation:", error)
    return { success: false, error: String(error) }
  }
}
