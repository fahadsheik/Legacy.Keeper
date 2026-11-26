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

    let records: any[] = []

    if (trusteeUserId) {
      const direct = await pb.collection("notifications").getFullList({
        filter: `user_id = "${trusteeUserId}"`,
        sort: "-created",
      })
      records.push(...direct)
    }

    if (ownerId) {
      // Notifications stored under owner's ID when trustee had no account yet
      const ownerNotifs = await pb.collection("notifications").getFullList({
        filter: `user_id = "${ownerId}" && type = "nominee_request"`,
        sort: "-created",
      })
      for (const n of ownerNotifs) {
        let data: any = {}
        try { data = typeof n.data === "string" ? JSON.parse(n.data) : (n.data ?? {}) } catch {}
        if (data.storedForOwner === true && (!trusteeEmail || data.trusteeEmail === trusteeEmail)) {
          records.push(n)
        }
      }
    }

    // Deduplicate
    const seen = new Set<string>()
    records = records.filter(n => {
      if (seen.has(n.id)) return false
      seen.add(n.id)
      return true
    })

    // Sort by created desc
    records.sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime())

    const notifications = records.map((n: any) => {
      let data: any = {}
      try { data = typeof n.data === "string" ? JSON.parse(n.data) : (n.data ?? {}) } catch {}
      return {
        id: n.id,
        title: n.title ?? "",
        message: n.message ?? "",
        type: n.type ?? "",
        is_read: n.is_read ?? false,
        created: n.created,
        data,
      }
    })

    return NextResponse.json({ notifications })
  } catch (error) {
    console.error("[trustee-notifications] Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
