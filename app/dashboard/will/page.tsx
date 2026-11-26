import { Suspense } from "react"
import { getPocketBase, getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { getCurrentRoleFromSession } from "@/app/actions/user-roles"
import { WillAndSuccessionClient } from "@/components/will/will-and-succession-client"

// Mark this route as dynamic
export const dynamic = 'force-dynamic'

export const metadata = {
  title: "Will & Succession | Legacy Keeper",
  description: "Manage your will and succession plans",
}

export default async function WillAndSuccessionPage() {
  const user = await getUserFromCookie()
  const cookieStore = await cookies()

  if (!user) {
    redirect("/login")
  }

  const pb = await getAuthenticatedPocketBase()

  // Get current role from session (if available)
  let currentRole = null
  try {
    currentRole = await getCurrentRoleFromSession()
  } catch (error) {
    console.error("Error getting current role:", error)
  }

  // --- GUARD: Only allow access if user is not nominee, or nominee with 'Financial Planning' access ---
  if (
    currentRole?.name === "nominee" &&
    (!currentRole.accessCategories || !currentRole.accessCategories.includes("Financial Planning"))
  ) {
    redirect("/dashboard")
  }

  // Determine the correct userId to fetch data for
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

  // Fetch wills data for the correct user
  const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? 'http://127.0.0.1:8090').replace(/\/$/, '')
  let wills: any[] = []
  try {
    const result = await pb.collection("wills").getList(1, 200, {
      filter: `user_id = "${userId}"`,
      sort: "-created",
    })
    wills = result.items.map((item) => {
      const rawFile = item.attachment_url
      const filename = Array.isArray(rawFile) ? rawFile[0] : rawFile
      return {
        ...item,
        attachment_url: filename
          ? `${pbUrl}/api/files/${item.collectionId}/${item.id}/${encodeURIComponent(filename)}`
          : null,
      }
    })
  } catch (error) {
    console.error("Error fetching wills:", error)
  }

  return (
    <div className="container mx-auto space-y-6 py-6">
      <WillAndSuccessionClient initialWills={wills} userId={userId} />
    </div>
  )
}
