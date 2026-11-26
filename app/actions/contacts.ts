"use server"

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { redirect } from "next/navigation"

export interface Contact {
  name: string
  email: string
  source: "nominee" | "trustee" | "debt_loan"
}

/**
 * Returns all contacts the current user has interacted with:
 * nominees, trustees, and people from debts/loans.
 * Deduped by email (case-insensitive).
 */
export async function getUserContacts(): Promise<{ success: true; contacts: Contact[] } | { success: false; error: string }> {
  try {
    const pb = await getAuthenticatedPocketBase()
    const user = await getUserFromCookie()
    if (!user) redirect("/login")

    const uid = user.id
    const contacts: Contact[] = []
    const seen = new Set<string>()

    const add = (name: string, email: string, source: Contact["source"]) => {
      const key = email.trim().toLowerCase()
      if (!key || seen.has(key)) return
      seen.add(key)
      contacts.push({ name: name?.trim() || "", email: key, source })
    }

    // Nominees
    try {
      const nominees = await pb.collection("nominees").getFullList({
        filter: `user_id = "${uid}"`,
        fields: "name,email",
      })
      for (const n of nominees) add(n.name, n.email, "nominee")
    } catch {}

    // Trustees
    try {
      const trustees = await pb.collection("trustees").getFullList({
        filter: `user_id = "${uid}"`,
        fields: "name,email",
      })
      for (const t of trustees) add(t.name, t.email, "trustee")
    } catch {}

    // Debts/Loans — person + person_email
    try {
      const debts = await pb.collection("debts_loans").getFullList({
        filter: `user_id = "${uid}"`,
        fields: "person,person_email",
      })
      for (const d of debts) {
        if (d.person_email) add(d.person, d.person_email, "debt_loan")
      }
    } catch {}

    return { success: true, contacts }
  } catch (e: any) {
    return { success: false, error: e.message ?? "Failed to fetch contacts" }
  }
}
