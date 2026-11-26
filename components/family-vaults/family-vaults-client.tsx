"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Download, FileText, Loader2 } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { AddMemberModal } from "./add-member-modal"
import { exportToCSV } from "@/utils/csv-export"
import { getFamilyMembers } from "@/app/actions/family-vaults"
import { useCachedData } from "@/lib/use-cached-data"
import { useRole } from "@/components/dashboard/role-context"
import { useRouter } from "next/navigation"

interface DocPreview {
  id: string
  document_title: string
  document_category: string | null
}

interface FamilyMember {
  id: string
  member_name: string
  contact_number: string | null
  relationship: string | null
  documents?: DocPreview[]
}

interface FamilyVaultsClientProps {
  initialMembers: FamilyMember[]
}

export function FamilyVaultsClient({ initialMembers }: FamilyVaultsClientProps) {
  const router = useRouter()
  const { currentRole } = useRole()
  
  // Check role access
  useEffect(() => {
    if (
      currentRole?.name === "nominee" &&
      (!currentRole.accessCategories || !currentRole.accessCategories.includes("Family"))
    ) {
      router.push("/dashboard")
    }
  }, [currentRole, router])
  
  // Use cached data fetching with 2-minute TTL
  const { data: fetchedMembers, loading, refetch } = useCachedData(
    async () => {
      const result = await getFamilyMembers()
      return result.success ? result.data || [] : []
    },
    { key: 'family-members', ttl: 120000 } // 2 minutes cache
  )
  
  const members = fetchedMembers || initialMembers
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const filteredMembers = members.filter(
    (member) =>
      member.member_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (member.contact_number && member.contact_number.includes(searchQuery)),
  )

  const handleExportCSV = () => {
    const csvData = members.map((member) => ({
      "Name": member.member_name,
      "Contact Number": member.contact_number || "",
    }))
    exportToCSV(csvData, "family_vault_members")
  }
  
  const handleMemberAdded = () => {
    // Refetch data after adding a member
    refetch()
  }

  if (loading && members.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col space-y-4">
        {/* Header - Responsive */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg sm:text-xl font-semibold">Family Vault ({members.length})</h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <Button 
              className="w-full sm:w-auto" 
              onClick={() => setIsAddModalOpen(true)}
            >
              Add New Member
            </Button>
            <Button 
              variant="outline" 
              className="w-full sm:w-auto flex items-center justify-center gap-2" 
              onClick={handleExportCSV}
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </Button>
          </div>
        </div>

        <div className="w-full max-w-md">
          <Input
            type="search"
            placeholder="Search"
            className="w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {filteredMembers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
            {filteredMembers.map((member) => {
              const docs = member.documents ?? []
              return (
                <Link key={member.id} href={`/dashboard/family-vaults/${member.id}`} className="block">
                  <div className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow flex flex-col items-center">
                    <div className="w-24 h-24 bg-gray-200 rounded-lg flex items-center justify-center mb-2">
                      <Image
                        src="/person-silhouette.png"
                        alt={member.member_name}
                        width={96}
                        height={96}
                        className="rounded-lg"
                      />
                    </div>
                    <h3 className="font-medium text-center">{member.member_name}</h3>
                    <p className="text-sm text-muted-foreground text-center">
                      {member.relationship || "No relationship"}
                    </p>

                    {/* Document name preview */}
                    {docs.length > 0 ? (
                      <div className="mt-2 w-full">
                        <div className="flex items-center gap-1 mb-1">
                          <FileText className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-400">{docs.length} document{docs.length !== 1 ? "s" : ""}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {docs.slice(0, 3).map((doc) => (
                            <span
                              key={doc.id}
                              className="inline-block text-xs bg-gray-100 text-gray-600 rounded px-1.5 py-0.5 truncate max-w-full"
                              title={doc.document_title}
                            >
                              {doc.document_title}
                            </span>
                          ))}
                          {docs.length > 3 && (
                            <span className="inline-block text-xs bg-gray-100 text-gray-400 rounded px-1.5 py-0.5">
                              +{docs.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-gray-400">No documents</p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 px-4 bg-gray-50 rounded-lg">
            <div className="text-center">
              <h3 className="mt-2 text-lg font-medium">
                {searchQuery ? "No matching family members found" : "No family members found"}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {searchQuery ? "Try adjusting your search query" : "Get started by adding a new family member"}
              </p>
            </div>
          </div>
        )}
      </div>

      <AddMemberModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleMemberAdded}
      />
    </>
  )
}
