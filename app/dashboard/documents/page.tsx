import { Suspense } from "react"
import { getAuthenticatedPocketBase } from "@/lib/pocketbase/client"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { redirect } from "next/navigation"
import { DocumentsClient } from "@/components/documents/documents-client"
import { TableLoadingSkeleton } from "@/components/ui/loading-states"

// Separate component for data fetching
async function DocumentsData({ userId }: { userId: string }) {
  const pb = await getAuthenticatedPocketBase()
  const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? 'http://127.0.0.1:8090').replace(/\/$/, '')

  let documentsData: any[] = []
  try {
    const result = await pb.collection("documents").getList(1, 200, {
      filter: `user_id = "${userId}"`,
      sort: "-created",
    })
    documentsData = result.items.map((item) => {
      const rawFile = item.attachment_url
      const filename = Array.isArray(rawFile) ? rawFile[0] : rawFile
      const fileUrl = filename
        ? `${pbUrl}/api/files/${item.collectionId}/${item.id}/${encodeURIComponent(filename)}`
        : null
      return {
        ...item,
        created_at: item.created_at ?? item.created,
        updated_at: item.updated_at ?? item.updated,
        attachment_url: fileUrl,
      }
    })
  } catch {}

  return <DocumentsClient initialDocuments={documentsData} userId={userId} />
}

export default async function DocumentsPage() {
  const user = await getUserFromCookie()

  if (!user) {
    redirect("/")
  }

  return (
    <Suspense fallback={<TableLoadingSkeleton rows={5} columns={4} />}>
      <DocumentsData userId={user.id} />
    </Suspense>
  )
}
