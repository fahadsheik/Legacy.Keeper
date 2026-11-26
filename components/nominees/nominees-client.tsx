"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { NomineesHeader } from "./nominees-header"
import { NomineeCard } from "./nominee-card"
import { EmptyState } from "./empty-state"
import { AddNomineeModal } from "./add-nominee-modal"
import { EditNomineeModal } from "./edit-nominee-modal"
import { useToast } from "@/components/ui/use-toast"
import { getNominees, deleteNominee } from "@/app/actions/nominees"
import { useSuccessModal } from "@/components/providers/success-modal-provider"

interface Nominee {
  id: string
  name: string
  email: string
  relationship: string
  phone: string
  access_categories: string[]
  access_level?: string
  profile_photo_url: string | null
  government_id_url: string | null
  status: string
  invitation_sent_at: string | null
}

interface NomineesClientProps {
  initialNominees: Nominee[]
}

export function NomineesClient({ initialNominees }: NomineesClientProps) {
  const router = useRouter()
  const [nominees, setNominees] = useState<Nominee[]>(initialNominees)
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedNominee, setSelectedNominee] = useState<Nominee | null>(null)
  const { toast } = useToast()
  const { showSuccess, showDeleteConfirm } = useSuccessModal()

  const filteredNominees = nominees.filter(
    (nominee) =>
      nominee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      nominee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      nominee.relationship?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleAddNominee = async () => {
    setIsAddModalOpen(false)
    await refreshNominees()
    router.refresh()
  }

  const handleEditNominee = async () => {
    setIsEditModalOpen(false)
    setSelectedNominee(null)
    await refreshNominees()
    router.refresh()
  }

  const confirmDeleteNominee = (nominee: Nominee) => {
    showDeleteConfirm(`Are you sure you want to Delete ${nominee.name}?`, async () => {
      try {
        const result = await deleteNominee(nominee.id)
        if (result.success) {
          showSuccess("Nominee Deleted Successfully")
          await refreshNominees()
          router.refresh()
        } else {
          toast({ title: "Error", description: `Failed to delete nominee: ${result.error}`, variant: "destructive" })
        }
      } catch (error) {
        toast({ title: "Error", description: `Failed to delete nominee: ${error}`, variant: "destructive" })
      }
    })
  }

  const refreshNominees = async () => {
    try {
      const refreshedNominees = await getNominees()
      setNominees(refreshedNominees as any)
    } catch (error) {
      toast({ title: "Error", description: "Failed to refresh nominees.", variant: "destructive" })
    }
  }

  const handleDownloadCSV = () => {
    const headers = ["Name", "Email", "Relationship", "Phone", "Access Categories", "Government ID URL"]
    const rows = nominees.map((nominee) => [
      nominee.name,
      nominee.email,
      nominee.relationship,
      nominee.phone,
      nominee.access_categories.join(", "),
      nominee.government_id_url || "",
    ])
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((field) => `"${(field || "").replace(/"/g, '""')}"`).join(",")),
    ].join("\r\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "nominees.csv"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <NomineesHeader
        nomineeCount={nominees.length}
        onAddNominee={() => setIsAddModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onDownload={handleDownloadCSV}
      />

      {nominees.length === 0 ? (
        <EmptyState onAddNominee={() => setIsAddModalOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNominees.map((nominee) => (
            <NomineeCard
              key={nominee.id}
              nominee={nominee}
              onEdit={() => {
                setSelectedNominee(nominee)
                setIsEditModalOpen(true)
              }}
              onDelete={() => confirmDeleteNominee(nominee)}
            />
          ))}
        </div>
      )}

      <AddNomineeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleAddNominee}
        existingNomineeEmails={nominees.map((n) => n.email.toLowerCase())}
      />

      {selectedNominee && (
        <EditNomineeModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false)
            setSelectedNominee(null)
          }}
          nominee={selectedNominee}
          onSuccess={handleEditNominee}
        />
      )}
    </>
  )
}
