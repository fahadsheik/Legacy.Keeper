import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"

export const dynamic = "force-dynamic"

// Individual approval: approve or reject a single nominee
export async function POST(request: NextRequest) {
  try {
    const { action, nomineeId } = await request.json()

    if (!action || !nomineeId || !["approve", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 })
    }

    const pb = await getAuthenticatedPocketBase()

    const nominee = await pb.collection("nominees").getOne(nomineeId)

    if (action === "approve") {
      await pb.collection("nominees").update(nomineeId, { status: "added" })

      // Assign nominee role if they have a user account
      try {
        const nomineeUsers = await pb.collection("users").getFullList({
          filter: `email = "${nominee.email}"`,
        })
        if (nomineeUsers.length > 0) {
          const roles = await pb.collection("roles").getFullList({ filter: `name = "nominee"` })
          if (roles.length > 0) {
            const existing = await pb.collection("user_roles").getFullList({
              filter: `user_id = "${nomineeUsers[0].id}" && role_id = "${roles[0].id}" && related_user_id = "${nominee.user_id}"`,
            })
            if (existing.length === 0) {
              await pb.collection("user_roles").create({
                user_id: nomineeUsers[0].id,
                role_id: roles[0].id,
                related_user_id: nominee.user_id,
              })
            }
          }
        }
      } catch {}
    } else {
      // Reject — revert to invited
      await pb.collection("nominees").update(nomineeId, { status: "invited" })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[trustee-individual-action] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
