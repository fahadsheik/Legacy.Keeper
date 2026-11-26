"use client"

import { useEffect } from "react"
import { deleteFamilyDocument } from "@/app/actions/family-vaults"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"

interface DeleteDocumentModalProps {
  isOpen: boolean
  onClose: () => void
  documentId: string
  documentTitle: string
  familyMemberId: string
}

export function DeleteDocumentModal({ isOpen, onClose, documentId, documentTitle, familyMemberId }: DeleteDocumentModalProps) {
  const { toast } = useToast()
  const { showDeleteConfirm, showSuccess } = useSuccessModal()

  useEffect(() => {
    if (!isOpen) return
    showDeleteConfirm(`Are you sure you want to Delete "${documentTitle}"?`, async () => {
      try {
        const result = await deleteFamilyDocument(documentId, familyMemberId)
        if (result.success) {
          showSuccess("Document Deleted Successfully")
          window.location.reload()
        } else {
          toast({ title: "Error", description: result.error || "Failed to delete document.", variant: "destructive" })
        }
      } catch {
        toast({ title: "Error", description: "An unexpected error occurred.", variant: "destructive" })
      } finally {
        onClose()
      }
    })
  }, [isOpen])

  return null
}
