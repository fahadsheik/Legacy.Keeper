"use server"

import { revalidatePath } from "next/cache"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { v4 as uuidv4 } from "uuid"
import { sendInvitationEmail } from "./send-invitation-email"

// Get all nominees for the current user
export async function getNominees() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) throw new Error("User not authenticated")

    const nominees = await pb
      .collection("nominees")
      .getFullList({ filter: `user_id = "${user.id}"`, sort: "-created" })

    return nominees || []
  } catch (error: any) {
    console.error("Error in getNominees:", error)
    throw error
  }
}

// Get the count of nominees for the current user
export async function getNomineeCount() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) throw new Error("User not authenticated")

    const result = await pb
      .collection("nominees")
      .getList(1, 1, { filter: `user_id = "${user.id}"` })

    return result.totalItems
  } catch (error: any) {
    console.error("Error in getNomineeCount:", error)
    throw error
  }
}

// Add a new nominee
export async function addNominee(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) throw new Error("User not authenticated")

    // Validate user profile exists
    try {
      await pb.collection("users").getOne(user.id)
    } catch {
      throw new Error("User profile not found. Please contact support or try logging out and back in.")
    }

    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const relationship = formData.get("relationship") as string
    const phone = formData.get("phone") as string
    const accessCategories = formData.getAll("accessCategories") as string[]
    const accessLevel = formData.get("access_level") as string || "immediate"
    const profilePhoto = formData.get("profilePhoto") as File
    const governmentId = formData.get("governmentId") as File

    const invitationToken = uuidv4()
    const now = new Date().toISOString()

    // Build FormData for PocketBase
    const pbFormData = new FormData()
    pbFormData.append("user_id", user.id)
    pbFormData.append("name", name)
    pbFormData.append("email", email)
    pbFormData.append("relationship", relationship)
    pbFormData.append("phone", phone)
    pbFormData.append("access_categories", JSON.stringify(accessCategories))
    pbFormData.append("access_level", accessLevel)
    pbFormData.append("status", "none")
    pbFormData.append("invitation_token", invitationToken)
    pbFormData.append("invitation_sent_at", now)

    if (profilePhoto && profilePhoto.size > 0) {
      pbFormData.append("profile_photo_url", profilePhoto)
    }
    if (governmentId && governmentId.size > 0) {
      pbFormData.append("government_id_url", governmentId)
    }

    const nominee = await pb.collection("nominees").create(pbFormData)

    // Send internal notification if user exists in system
    const { notifyNomineeInvitation } = await import("./internal-notifications")
    await notifyNomineeInvitation({
      nomineeEmail: email,
      nomineeName: name,
      nomineeId: nominee.id,
      inviterName: user.name || user.email || "A Legacy Keeper user",
      invitationToken,
    })

    // Send invitation email
    try {
      if (!user.email) throw new Error("User email not found")
      await sendInvitationEmail({
        nomineeId: nominee.id,
        nomineeName: name,
        nomineeEmail: email,
        inviterName: user.name || user.email,
        invitationToken,
      })
    } catch (emailError) {
      console.error("Error sending invitation email:", emailError)
      // Non-fatal
    }

    revalidatePath("/dashboard/nominees")
    revalidatePath("/dashboard")
    return { success: true, nominee }
  } catch (error: any) {
    console.error("Error in addNominee:", error)
    return { success: false, error: String(error) }
  }
}

// Update an existing nominee
export async function updateNominee(formData: FormData) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) throw new Error("User not authenticated")

    const id = formData.get("id") as string
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const relationship = formData.get("relationship") as string
    const phone = formData.get("phone") as string
    const accessCategories = formData.getAll("accessCategories") as string[]
    const accessLevel = formData.get("access_level") as string || "immediate"

    // Get the current nominee
    const currentNominee = await pb.collection("nominees").getOne(id)
    
    // Check if access level changed from after_death to immediate
    const accessLevelChanged = 
      currentNominee.access_level === "after_death" && 
      accessLevel === "immediate"

    const pbFormData = new FormData()
    pbFormData.append("name", name)
    pbFormData.append("relationship", relationship)
    pbFormData.append("phone", phone)
    pbFormData.append("access_categories", JSON.stringify(accessCategories))
    pbFormData.append("access_level", accessLevel)

    let newInvitationToken: string | null = null

    // If email has changed, reset invitation
    if (email !== currentNominee.email) {
      newInvitationToken = uuidv4()
      pbFormData.append("email", email)
      pbFormData.append("status", "pending")
      pbFormData.append("invitation_token", newInvitationToken)
      pbFormData.append("invitation_sent_at", new Date().toISOString())
      pbFormData.append("invitation_responded_at", "")
    }

    // Handle profile photo upload
    const profilePhoto = formData.get("profilePhoto") as File
    if (profilePhoto && profilePhoto.size > 0) {
      pbFormData.append("profile_photo_url", profilePhoto)
    }

    // Handle government ID deletion
    const deleteGovernmentId = formData.get("deleteGovernmentId") === "true"
    if (deleteGovernmentId) {
      pbFormData.append("government_id_url", "")
    }

    const nominee = await pb.collection("nominees").update(id, pbFormData)

    // If email changed, send new invitation
    if (newInvitationToken) {
      // Send internal notification if user exists
      const { notifyNomineeInvitation } = await import("./internal-notifications")
      await notifyNomineeInvitation({
        nomineeEmail: email,
        nomineeName: name,
        nomineeId: nominee.id,
        inviterName: user.name || user.email || "A Legacy Keeper user",
        invitationToken: newInvitationToken,
      })

      // Send email
      try {
        if (!user.email) throw new Error("User email not found")
        await sendInvitationEmail({
          nomineeId: nominee.id,
          nomineeName: name,
          nomineeEmail: email,
          inviterName: user.email,
          invitationToken: newInvitationToken,
        })
      } catch (emailError) {
        console.error("Error sending invitation email:", emailError)
        // Non-fatal
      }
    }

    // If access level changed to immediate, notify the nominee
    if (accessLevelChanged) {
      try {
        // Send internal notification if nominee has a user account
        const nomineeUsers = await pb.collection("users").getFullList({
          filter: `email = "${nominee.email}"`,
        })
        
        if (nomineeUsers.length > 0) {
          // Create internal notification
          await pb.collection("notifications").create({
            user_id: nomineeUsers[0].id,
            title: "Access Granted - Immediate Access",
            message: `${user.name || user.email} has granted you immediate access to their information. You can now view all shared data.`,
            type: "access_granted",
            is_read: false,
            data: JSON.stringify({
              nomineeId: nominee.id,
              ownerName: user.name || user.email,
              ownerId: user.id,
              accessLevel: "immediate",
            }),
          })
        }

        // Send email notification
        const { sendMail } = await import("@/lib/mailer")
        const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "")
        
        await sendMail({
          to: nominee.email,
          subject: "Access Granted - Immediate Access to Information",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background-color: #0a2642; padding: 20px; text-align: center;">
                <h1 style="color: white; margin: 0;">Legacy Keeper</h1>
              </div>
              
              <div style="padding: 30px; background-color: #f9fafb;">
                <h2 style="color: #0a2642; margin-top: 0;">Access Granted - Immediate Access</h2>
                
                <p style="color: #374151; line-height: 1.6;">
                  Hello ${nominee.name},
                </p>
                
                <p style="color: #374151; line-height: 1.6;">
                  <strong>${user.name || user.email}</strong> has updated your access level to <strong>Immediate Access</strong>.
                </p>
                
                <div style="background-color: #dbeafe; border-left: 4px solid #3b82f6; padding: 15px; margin: 20px 0;">
                  <p style="margin: 0; color: #1e40af; font-weight: 600;">
                    ✓ You now have immediate access to all shared information
                  </p>
                </div>
                
                <p style="color: #374151; line-height: 1.6;">
                  You can view the shared information by logging into your Legacy Keeper account.
                </p>
                
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${appUrl}/nominee-view" 
                     style="display: inline-block; background-color: #0a2642; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600;">
                    View Shared Information
                  </a>
                </div>
                
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                  <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
                    <strong>What is Legacy Keeper?</strong><br>
                    Legacy Keeper is a secure digital platform that helps individuals organize and protect their important information—financial accounts, legal documents, digital assets, and personal wishes.
                  </p>
                </div>
              </div>
              
              <div style="background-color: #f3f4f6; padding: 20px; text-align: center;">
                <p style="color: #6b7280; font-size: 12px; margin: 0;">
                  © ${new Date().getFullYear()} Legacy Keeper. All rights reserved.
                </p>
              </div>
            </div>
          `,
        })
      } catch (notificationError) {
        console.error("Error sending access granted notification:", notificationError)
        // Non-fatal - don't fail the update if notification fails
      }
    }

    revalidatePath("/dashboard/nominees")
    revalidatePath("/dashboard")
    return { success: true, nominee }
  } catch (error: any) {
    console.error("Error in updateNominee:", error)
    return { success: false, error: String(error) }
  }
}

// Delete a nominee
export async function deleteNominee(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) throw new Error("User not authenticated")

    // Fetch the nominee record first
    const nominee = await pb.collection("nominees").getOne(id)
    if (nominee.user_id !== user.id) {
      throw new Error("Nominee not found")
    }

    // Delete related notifications
    try {
      const notifs = await pb
        .collection("notifications")
        .getFullList({ filter: `type = "invitation_received"` })
      for (const n of notifs) {
        if (n.data?.nomineeId === id) {
          await pb.collection("notifications").delete(n.id)
        }
      }
    } catch {
      // Non-fatal
    }

    // Remove nominee role from user_roles
    try {
      const nomineeUsers = await pb
        .collection("users")
        .getFullList({ filter: `email = "${nominee.email}"` })
      if (nomineeUsers.length > 0) {
        const roles = await pb.collection("roles").getFullList({ filter: `name = "nominee"` })
        if (roles.length > 0) {
          const userRoles = await pb.collection("user_roles").getFullList({
            filter: `user_id = "${nomineeUsers[0].id}" && related_user_id = "${user.id}" && role_id = "${roles[0].id}"`,
          })
          for (const ur of userRoles) {
            await pb.collection("user_roles").delete(ur.id)
          }
        }
      }
    } catch {
      // Non-fatal
    }

    await pb.collection("nominees").delete(id)

    revalidatePath("/dashboard/nominees")
    revalidatePath("/dashboard")
    return { success: true }
  } catch (error: any) {
    console.error("Error in deleteNominee:", error)
    return { success: false, error: String(error) }
  }
}

// Resend invitation to a nominee
export async function resendInvitation(id: string) {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) throw new Error("User not authenticated")

    const nominee = await pb.collection("nominees").getOne(id)
    if (nominee.user_id !== user.id) {
      throw new Error("Nominee not found")
    }

    const invitationToken = uuidv4()
    const now = new Date().toISOString()

    await pb.collection("nominees").update(id, {
      invitation_token: invitationToken,
      invitation_sent_at: now,
      status: "pending",
    })

    // Send internal notification if user exists
    const { notifyNomineeInvitation } = await import("./internal-notifications")
    await notifyNomineeInvitation({
      nomineeEmail: nominee.email,
      nomineeName: nominee.name,
      nomineeId: nominee.id,
      inviterName: user.name || user.email || "A Legacy Keeper user",
      invitationToken,
    })

    // Send email
    if (!user.email) throw new Error("User email not found")
    await sendInvitationEmail({
      nomineeId: nominee.id,
      nomineeName: nominee.name,
      nomineeEmail: nominee.email,
      inviterName: user.email,
      invitationToken,
    })

    revalidatePath("/dashboard/nominees")
    return { success: true }
  } catch (error: any) {
    console.error("Error in resendInvitation:", error)
    return { success: false, error: String(error) }
  }
}

// Verify invitation token and update nominee status
export async function verifyInvitation(token: string, action: "accept" | "reject") {
  try {
    const pb = await getAuthenticatedPocketBase()

    const nominees = await pb
      .collection("nominees")
      .getFullList({ filter: `invitation_token = "${token}"` })

    if (nominees.length === 0) {
      throw new Error("Invalid or expired invitation token")
    }

    const nominee = nominees[0]

    await pb.collection("nominees").update(nominee.id, {
      status: action === "accept" ? "accepted" : "rejected",
      invitation_responded_at: new Date().toISOString(),
    })

    // If accepting, assign nominee role to the user if they have an account
    if (action === "accept") {
      try {
        const nomineeUsers = await pb.collection("users").getFullList({
          filter: `email = "${nominee.email}"`,
        })
        if (nomineeUsers.length > 0) {
          const nomineeUserId = nomineeUsers[0].id
          // Find or create the nominee role
          const roles = await pb.collection("roles").getFullList({ filter: `name = "nominee"` })
          if (roles.length > 0) {
            // Check if role already assigned
            const existing = await pb.collection("user_roles").getFullList({
              filter: `user_id = "${nomineeUserId}" && role_id = "${roles[0].id}" && related_user_id = "${nominee.user_id}"`,
            })
            if (existing.length === 0) {
              await pb.collection("user_roles").create({
                user_id: nomineeUserId,
                role_id: roles[0].id,
                related_user_id: nominee.user_id,
              })
            }
          }

          // Notify inviter of acceptance
          const { notifyInvitationAccepted } = await import("./internal-notifications")
          await notifyInvitationAccepted({
            inviterUserId: nominee.user_id,
            acceptedByName: nominee.name,
            acceptedByEmail: nominee.email,
            role: "nominee",
            recordId: nominee.id,
          })
        }
      } catch {
        // Non-fatal — role assignment failure should not block acceptance
      }
    } else {
      // Notify inviter of rejection
      try {
        const { notifyInvitationRejected } = await import("./internal-notifications")
        await notifyInvitationRejected({
          inviterUserId: nominee.user_id,
          rejectedByName: nominee.name,
          rejectedByEmail: nominee.email,
          role: "nominee",
          recordId: nominee.id,
        })
      } catch {
        // Non-fatal
      }
    }

    return { success: true }
  } catch (error: any) {
    console.error("Error in verifyInvitation:", error)
    return { success: false, error: String(error) }
  }
}
