import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const trusteeUserId = searchParams.get("trusteeUserId")
    const trusteeEmail = searchParams.get("trusteeEmail")
    const ownerId = searchParams.get("ownerId")

    if (!trusteeUserId && !ownerId) {
      return NextResponse.json({ error: "Missing trusteeUserId or ownerId" }, { status: 400 })
    }

    const pb = await getAuthenticatedPocketBase()

    let notifications: any[] = []

    if (trusteeUserId) {
      // Primary: trustee has a user account — fetch by their user ID
      const direct = await pb.collection("notifications").getFullList({
        filter: `user_id = "${trusteeUserId}" && type = "nominee_request" && is_read = false`,
        sort: "-created",
      })
      notifications.push(...direct)
    }

    if (ownerId) {
      // Fallback: trustee has no account yet — notifications stored under owner's ID
      // with storedForOwner = true in data
      const ownerNotifs = await pb.collection("notifications").getFullList({
        filter: `user_id = "${ownerId}" && type = "nominee_request" && is_read = false`,
        sort: "-created",
      })
      // Only include ones that were stored for the trustee (not the owner themselves)
      for (const n of ownerNotifs) {
        let data: any = {}
        try { data = typeof n.data === "string" ? JSON.parse(n.data) : (n.data ?? {}) } catch {}
        if (data.storedForOwner === true && (!trusteeEmail || data.trusteeEmail === trusteeEmail)) {
          notifications.push(n)
        }
      }
    }

    // Deduplicate by id
    const seen = new Set<string>()
    notifications = notifications.filter(n => {
      if (seen.has(n.id)) return false
      seen.add(n.id)
      return true
    })

    const requests = notifications.map((n: any) => {
      let data: any = {}
      try {
        data = typeof n.data === "string" ? JSON.parse(n.data) : (n.data ?? {})
      } catch {}
      return {
        id: n.id,
        nomineeId: data.nomineeId ?? "",
        nomineeName: data.nomineeName ?? "",
        nomineeEmail: data.nomineeEmail ?? "",
        nomineeToken: data.nomineeToken ?? "",
        requestedSections: Array.isArray(data.requestedSections) ? data.requestedSections : [],
        message: n.message ?? "",
        createdAt: n.created,
      }
    })

    return NextResponse.json({ requests })
  } catch (error) {
    console.error("[trustee-pending-requests] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
