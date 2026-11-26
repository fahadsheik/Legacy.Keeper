"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { TrusteesHeader } from "./trustees-header"
import { TrusteeCard } from "./trustee-card"
import { EmptyState } from "./empty-state"
import { AddTrusteeModal } from "./add-trustee-modal"
import { EditTrusteeModal } from "./edit-trustee-modal"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { deleteTrustee } from "@/app/actions/trustees"

interface Trustee {
  id: string
  name: string
  email: string
  relationship: string
  phone: string
  profile_photo_url?: string
  government_id_url?: string
  approval_type: string
  status: string
  invitation_token?: string
  invitation_sent_at?: string
  invitation_responded_at?: string
  created_at: string
  updated_at: string
}

interface TrusteesClientProps {
  initialTrustees: Trustee[]
}

export function TrusteesClient({ initialTrustees }: TrusteesClientProps) {
  const router = useRouter()
  const [trustees, setTrustees] = useState<Trustee[]>(initialTrustees)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedTrustee, setSelectedTrustee] = useState<Trustee | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const { toast } = useToast()
  const { showSuccess, showDeleteConfirm } = useSuccessModal()

  const filteredTrustees = trustees.filter(
    (trustee) =>
      trustee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trustee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trustee.relationship.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleAddTrustee = (newTrustee: Trustee) => {
    setTrustees([newTrustee, ...trustees])
    showSuccess("Trustee Added Successfully")
    router.refresh()
  }

  const handleUpdateTrustee = (updatedTrustee: Trustee) => {
    setTrustees(trustees.map((t) => (t.id === updatedTrustee.id ? updatedTrustee : t)))
    showSuccess("Trustee Updated Successfully")
    router.refresh()
  }

  const openEditModal = (trustee: Trustee) => {
    setSelectedTrustee(trustee)
    setIsEditModalOpen(true)
  }

  const openDeleteConfirm = (trustee: Trustee) => {
    showDeleteConfirm(`Are you sure you want to Delete ${trustee.name}?`, async () => {
      try {
        const result = await deleteTrustee(trustee.id)
        if (result.error) throw new Error(result.error)
        setTrustees((prev) => prev.filter((t) => t.id !== trustee.id))
        showSuccess("Trustee Deleted Successfully")
        router.refresh()
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to delete trustee.",
          variant: "destructive",
        })
      }
    })
  }

  return (
    <div className="flex flex-col space-y-6">
      <TrusteesHeader
        onAddTrustee={() => setIsAddModalOpen(true)}
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
        canAddTrustee={true}
      />

      {filteredTrustees.length === 0 ? (
        <EmptyState onAddTrustee={() => setIsAddModalOpen(true)} />
      ) : (
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-1">
          {filteredTrustees.map((trustee) => (
            <TrusteeCard
              key={trustee.id}
              trustee={trustee}
              onEdit={() => openEditModal(trustee)}
              onDelete={() => openDeleteConfirm(trustee)}
            />
          ))}
        </div>
      )}

      {isAddModalOpen && (
        <AddTrusteeModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAddTrustee={handleAddTrustee}
        />
      )}

      {isEditModalOpen && selectedTrustee && (
        <EditTrusteeModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false)
            setSelectedTrustee(null)
          }}
          trustee={selectedTrustee}
          onUpdateTrustee={handleUpdateTrustee}
        />
      )}
    </div>
  )
}
