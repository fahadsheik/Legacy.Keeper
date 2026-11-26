"use client"

import { useState } from "react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"
import type { DebtLoan } from "@/lib/pocketbase/types"
import { deleteDebtLoan } from "@/app/actions/debts-loans"

interface DeleteDebtLoanModalProps {
  isOpen: boolean
  onClose: () => void
  debtLoan: DebtLoan
}

export function DeleteDebtLoanModal({ isOpen, onClose, debtLoan }: DeleteDebtLoanModalProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")

  const handleDelete = async () => {
    if (!reason.trim() || reason.trim().length < 5) {
      setError("Please provide a reason for deletion (minimum 5 characters).")
      return
    }
    setError("")
    setLoading(true)

    try {
      const result = await deleteDebtLoan(debtLoan.id, reason.trim())
      if (!result.success) {
        setError(result.error ?? "Failed to delete entry.")
        return
      }

      toast({ title: "Deleted", description: "Debt/loan entry deleted successfully." })
      setReason("")
      onClose()
      router.refresh()
    } catch (e: any) {
      setError(e.message || "An error occurred while deleting the entry.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => { if (!open) { setReason(""); setError("") } onClose() }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete the debt/loan entry for <strong>{debtLoan.person}</strong>.
            This action cannot be undone. Please provide a reason.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-2 py-2">
          <Label htmlFor="delete-reason">Reason for deletion <span className="text-red-500">*</span></Label>
          <Textarea
            id="delete-reason"
            placeholder="e.g. Entry was created with incorrect amount, re-creating with correct details."
            value={reason}
            onChange={(e) => { setReason(e.target.value); if (error) setError("") }}
            className="min-h-[80px] resize-none text-sm"
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading} onClick={() => { setReason(""); setError("") }}>
            Cancel
          </AlertDialogCancel>
          <Button
            onClick={handleDelete}
            disabled={loading || reason.trim().length < 5}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {loading ? "Deleting..." : "Delete Entry"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
