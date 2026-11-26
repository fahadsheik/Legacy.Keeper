import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"

export const dynamic = "force-dynamic"

// Group approval: approve or reject ALL nominees for an owner at once
export async function POST(request: NextRequest) {
  try {
    const { action, ownerEmail } = await request.json()

    if (!action || !ownerEmail || !["approve", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    }

    const pb = await getAuthenticatedPocketBase()

    // Find owner
    const users = await pb.collection("users").getFullList({
      filter: `email = "${ownerEmail}"`,
    })
    if (!users.length) return NextResponse.json({ error: "Owner not found" }, { status: 404 })
    const owner = users[0]

    // Get all nominees for this owner
    const nominees = await pb.collection("nominees").getFullList({
      filter: `user_id = "${owner.id}"`,
    })

    if (action === "approve") {
      // Grant access to ALL nominees — set status to "added" and assign nominee role
      for (const nominee of nominees) {
        try {
          await pb.collection("nominees").update(nominee.id, { status: "added" })

          // Assign nominee role if they have a user account
          const nomineeUsers = await pb.collection("users").getFullList({
            filter: `email = "${nominee.email}"`,
          })
          if (nomineeUsers.length > 0) {
            const roles = await pb.collection("roles").getFullList({ filter: `name = "nominee"` })
            if (roles.length > 0) {
              // Avoid duplicate role assignment
              const existing = await pb.collection("user_roles").getFullList({
                filter: `user_id = "${nomineeUsers[0].id}" && role_id = "${roles[0].id}" && related_user_id = "${owner.id}"`,
              })
              if (existing.length === 0) {
                await pb.collection("user_roles").create({
                  user_id: nomineeUsers[0].id,
                  role_id: roles[0].id,
                  related_user_id: owner.id,
                })
              }
            }
          }
        } catch {
          // Continue with other nominees
        }
      }
    } else {
      // Reject — set all back to "invited" (no access)
      for (const nominee of nominees) {
        try {
          await pb.collection("nominees").update(nominee.id, { status: "invited" })
        } catch {}
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[trustee-group-action] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
