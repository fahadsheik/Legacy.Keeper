"use client"

import { useEffect } from "react"
import { deleteFamilyMember } from "@/app/actions/family-vaults"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { useRouter } from "next/navigation"

interface DeleteMemberModalProps {
  isOpen: boolean
  onClose: () => void
  memberId: string
  memberName: string
}

export function DeleteMemberModal({ isOpen, onClose, memberId, memberName }: DeleteMemberModalProps) {
  const { toast } = useToast()
  const { showDeleteConfirm, showSuccess } = useSuccessModal()
  const router = useRouter()

  useEffect(() => {
    if (!isOpen) return
    showDeleteConfirm(`Are you sure you want to Delete ${memberName}?`, async () => {
      try {
        const result = await deleteFamilyMember(memberId)
        if (result.success) {
          showSuccess("Member Deleted Successfully")
          router.push("/dashboard/family-vaults")
        } else {
          toast({ title: "Error", description: result.error || "Failed to delete member.", variant: "destructive" })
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
