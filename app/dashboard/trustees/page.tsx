import type { Metadata } from "next"
import { TrusteesClient } from "@/components/trustees/trustees-client"
import { getPocketBase, getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"

export const metadata: Metadata = {
  title: "Trustees | Legacy Keeper",
  description: "Manage your trustees",
}

export default async function TrusteesPage() {
  const user = await getUserFromCookie()

  if (!user) {
    return <div>Please log in to view this page.</div>
  }

  const pb = await getAuthenticatedPocketBase()

  // Fetch trustees
  let trustees: any[] = []
  try {
    const result = await pb.collection("trustees").getList(1, 200, {
      filter: `user_id = "${user.id}"`,
      sort: "-created",
    })
    trustees = result.items
  } catch (error) {
    console.error("Error fetching trustees:", error)
    return <div>Error loading trustees. Please try again later.</div>
  }

  return <TrusteesClient initialTrustees={trustees} />
}
