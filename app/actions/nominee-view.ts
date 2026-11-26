"use server"

import PocketBase from "pocketbase"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

// Public action — no auth cookie needed. Verifies token + email match, returns owner's data.
export async function getNomineeViewData(token: string, viewerEmail: string) {
  try {
    const pb = new PocketBase(process.env.NEXT_PUBLIC_POCKETBASE_URL)

    // Find the nominee record by token
    const nominees = await pb
      .collection("nominees")
      .getFullList({ filter: `invitation_token = "${token}" && status = "accepted"` })

    if (nominees.length === 0) {
      return { success: false, error: "Invalid or expired token" }
    }

    const nominee = nominees[0]

    // Verify the viewer's email matches the nominee's email
    if (nominee.email.toLowerCase() !== viewerEmail.toLowerCase()) {
      return { success: false, error: "Email does not match this invitation" }
    }

    const ownerId = nominee.user_id
    let accessCategories: string[] = []
    try {
      const raw = nominee.access_categories
      accessCategories = Array.isArray(raw) ? raw : typeof raw === "string" ? JSON.parse(raw) : []
    } catch {}

    // Fetch owner info
    let ownerName = "Unknown"
    let ownerProtocolStatus = "none"
    try {
      const owner = await pb.collection("users").getOne(ownerId)
      ownerName = owner.name || owner.email || "Unknown"
      ownerProtocolStatus = owner.protocol_status || "none"
    } catch {}

    const data: Record<string, any[]> = {}

    // Map category names to collection names
    const categoryMap: Record<string, { collection: string; filter: string }> = {
      "Transactions":                    { collection: "transactions",           filter: `user_id = "${ownerId}"` },
      "Debts and Loans":                 { collection: "debts_loans",            filter: `user_id = "${ownerId}"` },
      "Deposits and Investments":        { collection: "deposits_investments",   filter: `user_id = "${ownerId}"` },
      "Documents Store":                 { collection: "documents",              filter: `user_id = "${ownerId}"` },
      "Insurance":                       { collection: "insurance",              filter: `user_id = "${ownerId}"` },
      "Health Records":                  { collection: "health_records",         filter: `user_id = "${ownerId}"` },
      "Family Vaults":                   { collection: "family_members",         filter: `user_id = "${ownerId}"` },
      "Digital Accounts and Subscriptions": { collection: "digital_accounts",   filter: `user_id = "${ownerId}"` },
      "Will and Successions":            { collection: "wills",                  filter: `user_id = "${ownerId}"` },
      "Business Plans":                  { collection: "business_plans",         filter: `user_id = "${ownerId}"` },
    }

    for (const category of accessCategories) {
      const mapping = categoryMap[category]
      if (!mapping) continue
      try {
        const records = await pb
          .collection(mapping.collection)
          .getFullList({ filter: mapping.filter, sort: "-created" })
        data[category] = records
      } catch {
        data[category] = []
      }
    }

    return {
      success: true,
      ownerId,
      ownerName,
      ownerProtocolStatus,
      nomineeName: nominee.name,
      nomineeEmail: nominee.email,
      accessCategories,
      data,
    }
  } catch (error: any) {
    return { success: false, error: String(error) }
  }
}

// Token-only lookup — no email verification needed (used after onboarding flow)
export async function getNomineeViewDataByToken(token: string) {
  try {
    // Use admin-authenticated PocketBase so we can read the users collection
    const pb = await getAuthenticatedPocketBase()

    const nominees = await pb
      .collection("nominees")
      .getFullList({ filter: `invitation_token = "${token}" && status = "accepted"` })

    if (nominees.length === 0) {
      return { success: false, error: "Invalid or expired token" }
    }

    const nominee = nominees[0]
    const ownerId = nominee.user_id

    let accessCategories: string[] = []
    try {
      const raw = nominee.access_categories
      accessCategories = Array.isArray(raw) ? raw : typeof raw === "string" ? JSON.parse(raw) : []
    } catch {}

    let ownerName = "Unknown"
    try {
      const owner = await pb.collection("users").getOne(ownerId)
      ownerName = owner.name || owner.email || "Unknown"
    } catch (e) {
      console.error("[getNomineeViewDataByToken] Failed to fetch owner:", e)
    }

    const data: Record<string, any[]> = {}
    const categoryMap: Record<string, { collection: string; filter: string }> = {
      "Transactions":                           { collection: "transactions",         filter: `user_id = "${ownerId}"` },
      "Debts and Loans":                        { collection: "debts_loans",          filter: `user_id = "${ownerId}"` },
      "Deposits and Investments":               { collection: "deposits_investments", filter: `user_id = "${ownerId}"` },
      "Documents Store":                        { collection: "documents",            filter: `user_id = "${ownerId}"` },
      "Insurance":                              { collection: "insurance",            filter: `user_id = "${ownerId}"` },
      "Health Records":                         { collection: "health_records",       filter: `user_id = "${ownerId}"` },
      "Family Vaults":                          { collection: "family_members",       filter: `user_id = "${ownerId}"` },
      "Digital Accounts and Subscriptions":     { collection: "digital_accounts",     filter: `user_id = "${ownerId}"` },
      "Will and Successions":                   { collection: "wills",                filter: `user_id = "${ownerId}"` },
      "Business Plans":                         { collection: "business_plans",       filter: `user_id = "${ownerId}"` },
    }

    for (const category of accessCategories) {
      const mapping = categoryMap[category]
      if (!mapping) continue
      try {
        const records = await pb.collection(mapping.collection).getFullList({ filter: mapping.filter, sort: "-created" })
        data[category] = records
      } catch {
        data[category] = []
      }
    }

    return {
      success: true,
      ownerId,
      ownerName,
      nomineeName: nominee.name,
      nomineeEmail: nominee.email,
      accessCategories,
      data,
    }
  } catch (error: any) {
    return { success: false, error: String(error) }
  }
}

// Send access request notification to the trustee for a specific locked section
export async function sendAccessRequest(token: string, section: string, message: string) {
  try {
    const pb = await getAuthenticatedPocketBase()

    const nominees = await pb
      .collection("nominees")
      .getFullList({ filter: `invitation_token = "${token}" && status = "accepted"` })

    if (nominees.length === 0) return { success: false, error: "Invalid token" }

    const nominee = nominees[0]
    const ownerId = nominee.user_id

    // Route to trustee only — never fall back to owner
    let targetUserId: string | null = null
    try {
      const trustees = await pb.collection("trustees").getFullList({
        filter: `user_id = "${ownerId}" && status = "accepted"`,
      })
      if (trustees.length > 0) {
        const trusteeUsers = await pb.collection("users").getFullList({
          filter: `email = "${trustees[0].email}"`,
        })
        if (trusteeUsers.length > 0) targetUserId = trusteeUsers[0].id
      }
    } catch {}

    if (!targetUserId) {
      return { success: false, error: "No trustee found for this account." }
    }

    await pb.collection("notifications").create({
      user_id: targetUserId,
      title: "Access Request from Nominee",
      message: `${nominee.name} is requesting access to "${section}".${message ? ` Message: ${message}` : ""}`,
      type: "nominee_request",
      is_read: false,
      created_at: new Date().toISOString(),
      data: JSON.stringify({
        nomineeId: nominee.id,
        nomineeName: nominee.name,
        nomineeEmail: nominee.email,
        nomineeToken: token,
        requestedSections: [section],
        ownerId,
      }),
    })

    return { success: true }
  } catch (error: any) {
    console.error("[sendAccessRequest] Error:", String(error))
    return { success: false, error: String(error) }
  }
}

// Notify owner when nominee accepts the invitation
export async function sendNomineeAcceptedNotification(token: string) {
  try {
    const pb = await getAuthenticatedPocketBase()

    const nominees = await pb
      .collection("nominees")
      .getFullList({ filter: `invitation_token = "${token}"` })

    if (nominees.length === 0) return { success: false }

    const nominee = nominees[0]

    await pb.collection("notifications").create({
      user_id: nominee.user_id,
      title: "Nominee Accepted",
      message: `${nominee.name} has accepted your nomination request.`,
      type: "invitation_received",
      is_read: false,
      created_at: new Date().toISOString(),
      data: {
        nomineeId: nominee.id,
        nomineeName: nominee.name,
        nomineeEmail: nominee.email,
        status: "accepted",
      },
    })

    return { success: true }
  } catch (error: any) {
    return { success: false }
  }
}

// Fetch pending access requests (nominee_request notifications) for the current owner
export async function getPendingAccessRequests() {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user?.id) return { success: false, requests: [] }

    const notifications = await pb.collection("notifications").getFullList({
      filter: `user_id = "${user.id}" && type = "nominee_request" && is_read = false`,
      sort: "-created",
    })

    const requests = notifications.map((n: any) => {
      // PocketBase may return data as a string — parse it
      let data: any = {}
      try {
        data = typeof n.data === "string" ? JSON.parse(n.data) : (n.data ?? {})
      } catch {}

      return {
        id: n.id,
        nomineeId: data.nomineeId ?? "",
        nomineeName: data.nomineeName ?? "",
        nomineeEmail: data.nomineeEmail ?? "",
        requestedSections: Array.isArray(data.requestedSections) ? data.requestedSections : [],
        message: n.message ?? "",
        createdAt: n.created,
      }
    })

    return { success: true, requests }
  } catch (error: any) {
    return { success: false, requests: [] }
  }
}
