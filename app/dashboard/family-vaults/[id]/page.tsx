import { cookies } from "next/headers"
import { getUserFromCookie } from "@/lib/pocketbase/auth"
import { redirect } from "next/navigation"
import { notFound } from "next/navigation"
import { getFamilyMember, getFamilyDocuments } from "@/app/actions/family-vaults"
import { FamilyMemberDetailClient } from "@/components/family-vaults/family-member-detail-client"

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ [key: string]: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function Page({ params, searchParams }: PageProps) {
  const { id } = await params
  await searchParams

  const user = await getUserFromCookie()
  if (!user) {
    redirect("/login")
  }

  const { success: memberSuccess, data: member, error: memberError } = await getFamilyMember(id)

  if (!memberSuccess || !member) {
    console.error("Error fetching family member:", memberError)
    notFound()
  }

  const { success: docsSuccess, data: documents, error: docsError } = await getFamilyDocuments(id)

  if (!docsSuccess) {
    console.error("Error fetching family documents:", docsError)
  }

  return (
    <div className="container mx-auto p-4 md:p-6">
      <FamilyMemberDetailClient member={member as any} documents={(documents || []) as any} />
    </div>
  )
}
