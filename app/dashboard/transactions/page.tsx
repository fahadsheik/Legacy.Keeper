// Mark this route as dynamic
export const dynamic = 'force-dynamic'

import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { TransactionsHeader } from "@/components/transactions/transactions-header"
import { TransactionsTabs } from "@/components/transactions/transactions-tabs"
import { redirect } from "next/navigation"
import { getTransactionsForRole } from "@/app/actions/transactions"
import { getCurrentRoleFromSession } from "@/app/actions/user-roles"

export default async function TransactionsPage() {
  const [user, currentRole] = await Promise.all([
    getUserFromCookie(),
    getCurrentRoleFromSession().catch(() => null),
  ])

  if (!user) redirect("/")

  if (
    currentRole?.name === "nominee" &&
    (!currentRole.accessCategories || !currentRole.accessCategories.includes("Finance"))
  ) {
    redirect("/dashboard")
  }

  const [userData, transactionsData] = await Promise.all([
    getAuthenticatedPocketBase().then(pb => pb.collection("users").getOne(user.id)).catch(() => null),
    getTransactionsForRole(user.id, currentRole || { name: "user" }),
  ])

  return (
    <div className="space-y-6">
      <TransactionsHeader userData={userData} />
      <TransactionsTabs transactionsData={(transactionsData || []) as any} />
    </div>
  )
}
