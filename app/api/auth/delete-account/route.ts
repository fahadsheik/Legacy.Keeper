import { getPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { NextResponse } from "next/server"

export async function DELETE() {
  try {
    const user = await getUserFromCookie()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const pb = getPocketBase()
    const userId = user.id

    // Delete in order to respect relation constraints
    const collections = [
      'user_roles', 'transactions', 'requests', 'nominees', 'trustees',
      'reminders', 'deposits_investments', 'debts_loans', 'insurance',
      'health_records', 'digital_accounts', 'business_plans', 'documents',
    ]

    for (const col of collections) {
      try {
        const records = await pb.collection(col).getFullList({
          filter: `user_id = "${userId}"`,
        })
        for (const rec of records) {
          await pb.collection(col).delete(rec.id)
        }
      } catch {
        // Continue even if a collection delete fails
      }
    }

    // Delete requests where user is recipient
    try {
      const recipientRequests = await pb.collection('requests').getFullList({
        filter: `recipient_id = "${userId}"`,
      })
      for (const rec of recipientRequests) {
        await pb.collection('requests').delete(rec.id)
      }
    } catch { /* ignore */ }

    // Delete user record
    await pb.collection('users').delete(userId)

    return NextResponse.json({ message: "Account deleted successfully" }, { status: 200 })
  } catch (error) {
    console.error("Error deleting account:", error)
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 })
  }
}
