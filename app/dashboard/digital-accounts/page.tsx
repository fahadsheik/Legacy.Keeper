// Mark this route as dynamic
export const dynamic = 'force-dynamic'

import type { Metadata } from "next"
import { getPocketBase, getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { getCurrentRoleFromSession } from "@/app/actions/user-roles"

import { DigitalAccountsClient } from "@/components/digital-accounts/digital-accounts-client"

export const metadata: Metadata = {
  title: "Digital Accounts | Legacy Keeper",
  description: "Manage your digital accounts and passwords securely.",
}

export default async function DigitalAccountsPage() {
  const cookieStore = await cookies()
  const user = await getUserFromCookie()
  const pb = await getAuthenticatedPocketBase()

  if (!user) {
    redirect("/")
  }

  // Get current role from session (if available)
  let currentRole = null
  try {
    currentRole = await getCurrentRoleFromSession()
  } catch (error) {
    console.error("Error getting current role:", error)
  }

  // --- GUARD: Only allow access if user is not nominee, or nominee with 'Family' access ---
  if (
    currentRole?.name === "nominee" &&
    (!currentRole.accessCategories || !currentRole.accessCategories.includes("Family"))
  ) {
    redirect("/dashboard")
  }
  // -----------------------------------------------------------------------------

  // Determine the correct userId to fetch data for
  let userId = user.id
  if (currentRole?.name === "nominee" && currentRole.relatedUser?.email) {
    try {
      const result = await pb.collection("users").getList(1, 1, {
        filter: `email = "${currentRole.relatedUser.email}"`,
        fields: "id",
      });
      if (result.items[0]?.id) userId = result.items[0].id;
    } catch {}
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8">
      <DigitalAccountsClient userId={userId} />
    </div>
  )
}
