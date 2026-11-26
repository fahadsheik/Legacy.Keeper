import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { DebtsLoansTabs } from "@/components/debts-loans/debts-loans-tabs"
import { redirect } from "next/navigation"
import DebtsLoansHeaderClient from "@/components/debts-loans/debts-loans-header-client"
import { getCurrentRoleFromSession } from "@/app/actions/user-roles"

export const dynamic = 'force-dynamic'

export const metadata = {
  title: "Debts & Loans | Legacy Keeper",
  description: "Manage your debts and loans",
}

export default async function DebtsLoansPage() {
  const [user, currentRole] = await Promise.all([
    getUserFromCookie(),
    getCurrentRoleFromSession().catch(() => null),
  ])

  if (!user) redirect("/login")

  if (
    currentRole?.name === "nominee" &&
    (!currentRole.accessCategories || !currentRole.accessCategories.includes("Finance"))
  ) {
    redirect("/dashboard")
  }

  const pb = await getAuthenticatedPocketBase()

  // Resolve userId (nominee sees related user's data)
  let userId = user.id
  if (currentRole?.name === "nominee" && currentRole.relatedUser?.email) {
    try {
      const result = await pb.collection("users").getList(1, 1, {
        filter: `email = "${currentRole.relatedUser.email}"`,
        fields: "id",
      })
      if (result.items[0]?.id) userId = result.items[0].id
    } catch {}
  }

  let debtsLoans: any[] = []
  try {
    const result = await pb.collection("debts_loans").getList(1, 200, {
      filter: `user_id = "${userId}"`,
      sort: "-created",
    })
    debtsLoans = result.items
  } catch {}

  const moneyGiven = debtsLoans.filter((item) => item.transaction_type === "Given")
  const moneyReceived = debtsLoans.filter((item) => item.transaction_type === "Received")

  return (
    <div className="container mx-auto space-y-6 p-4 sm:p-6 py-6">
      <DebtsLoansHeaderClient />
      <DebtsLoansTabs moneyGiven={moneyGiven} moneyReceived={moneyReceived} />
    </div>
  )
}
