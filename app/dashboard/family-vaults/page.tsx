import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { redirect } from "next/navigation"
import { FamilyVaultsClient } from "@/components/family-vaults/family-vaults-client"
import { PageHeaderWithInfo } from "@/components/ui/page-header-with-info"

// Remove force-dynamic to allow caching and faster navigation
// Data will be fetched client-side with caching

export default async function FamilyVaultsPage() {
  const user = await getUserFromCookie()
  if (!user) {
    redirect("/login")
  }

  // Client component will handle role checking and data fetching with caching
  return (
    <div className="container mx-auto p-4 md:p-6">
      <div className="flex flex-col space-y-6">
        <PageHeaderWithInfo
          title="Family Vaults"
          description="Store and manage important records for your family members including personal details, documents, and health information in secure individual vaults."
        />
        <FamilyVaultsClient initialMembers={[]} />
      </div>
    </div>
  )
}
