// Mark this route as dynamic
export const dynamic = 'force-dynamic'

import { Suspense } from "react"
import { InsuranceHeader } from "@/components/insurance/insurance-header"
import { InsuranceTabs } from "@/components/insurance/insurance-tabs"
import { InsuranceTable } from "@/components/insurance/insurance-table"
import { getInsuranceCount } from "@/app/actions/insurance"
import { getCurrentRoleFromSession } from "@/app/actions/user-roles"
import { redirect } from "next/navigation"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { TableLoadingSkeleton } from "@/components/ui/loading-states"

interface PageProps {
  searchParams: Promise<{
    page?: string
    type?: string
    search?: string
  }>
}

export default async function Page({ searchParams }: PageProps) {
  const [[user, currentRole], params] = await Promise.all([
    Promise.all([
      getUserFromCookie(),
      getCurrentRoleFromSession().catch(() => null),
    ]),
    searchParams,
  ])

  let userId = user?.id ?? null

  if (
    currentRole?.name === "nominee" &&
    (!currentRole.accessCategories || !currentRole.accessCategories.includes("Family"))
  ) {
    redirect("/dashboard")
  }

  if (currentRole?.name === "nominee" && currentRole.relatedUser?.email) {
    try {
      const pb = await getAuthenticatedPocketBase()
      const result = await pb.collection("users").getList(1, 1, {
        filter: `email = "${currentRole.relatedUser.email}"`,
        fields: "id",
      })
      if (result.items[0]?.id) userId = result.items[0].id
    } catch {}
  }

  const page = typeof params.page === "string" ? Number(params.page) : 1
  const insuranceType = typeof params.type === "string" ? params.type : "All"
  const searchQuery = typeof params.search === "string" ? params.search : ""

  const { count } = await getInsuranceCount()

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <InsuranceHeader count={count} />
      <InsuranceTabs activeTab={insuranceType} />
      <Suspense fallback={<TableLoadingSkeleton rows={5} columns={5} />}>
        <InsuranceTable currentPage={page} insuranceType={insuranceType} searchQuery={searchQuery} userId={userId} />
      </Suspense>
    </div>
  )
}
