// Mark this route as dynamic
export const dynamic = 'force-dynamic'

import { Suspense } from "react"
import { getBusinessPlans } from "@/app/actions/business-plans"
import { BusinessPlansHeader } from "@/components/business-plans/business-plans-header"
import { BusinessPlansTable } from "@/components/business-plans/business-plans-table"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { getCurrentRoleFromSession } from "@/app/actions/user-roles"
import { redirect } from "next/navigation"
import { TableLoadingSkeleton } from "@/components/ui/loading-states"

async function BusinessPlansData({ userId, currentRole }: { userId: string; currentRole: any }) {
  const { data: businessPlans, error } = await getBusinessPlans(userId, currentRole || { name: "user" })
  return <BusinessPlansTable businessPlans={businessPlans || []} error={error} />
}

export default async function BusinessPlansPage() {
  const [user, currentRole] = await Promise.all([
    getUserFromCookie(),
    getCurrentRoleFromSession().catch(() => null),
  ])

  if (!user) redirect("/")

  if (
    currentRole?.name === "nominee" &&
    (!currentRole.accessCategories || !currentRole.accessCategories.includes("Financial Planning"))
  ) {
    redirect("/dashboard")
  }

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <BusinessPlansHeader />
      <Suspense fallback={<TableLoadingSkeleton rows={5} columns={4} />}>
        <BusinessPlansData userId={user.id} currentRole={currentRole} />
      </Suspense>
    </div>
  )
}
