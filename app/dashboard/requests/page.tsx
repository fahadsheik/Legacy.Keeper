import { getPocketBase, getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { redirect } from "next/navigation"
import RequestsPageClient from "@/components/requests/requests-page-client"

export default async function RequestsPage() {
  const user = await getUserFromCookie()

  if (!user) {
    redirect("/")
  }

  const pb = await getAuthenticatedPocketBase()

  // Get user data
  let userData: any = null
  try {
    userData = await pb.collection("users").getOne(user.id)
  } catch {}

  // Get requests received
  let requestsReceived: any[] = []
  try {
    const result = await pb.collection("requests").getList(1, 200, {
      filter: `recipient_id = "${user.id}"`,
      expand: "user_id",
    })
    requestsReceived = result.items.map(r => ({
      ...r,
      sender: r.expand?.user_id || null,
    }))
  } catch {}

  // Get requests sent
  let requestsSent: any[] = []
  try {
    const result = await pb.collection("requests").getList(1, 200, {
      filter: `user_id = "${user.id}"`,
      expand: "recipient_id",
    })
    requestsSent = result.items.map(r => ({
      ...r,
      recipient: r.expand?.recipient_id || null,
    }))
  } catch {}

  return (
    <RequestsPageClient
      userData={userData}
      requestsReceived={requestsReceived}
      requestsSent={requestsSent}
    />
  )
}
