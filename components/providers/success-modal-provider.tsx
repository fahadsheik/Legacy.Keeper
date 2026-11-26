"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { SuccessModal } from "@/components/ui/success-modal"
import { DeleteConfirmModal } from "@/components/ui/delete-confirm-modal"

interface DeleteConfirmState {
  message: string
  onConfirm: () => void
}

interface SuccessModalContextValue {
  showSuccess: (message: string) => void
  showDeleteConfirm: (message: string, onConfirm: () => void) => void
}

const SuccessModalContext = createContext<SuccessModalContextValue>({
  showSuccess: () => {},
  showDeleteConfirm: () => {},
})

export function SuccessModalProvider({ children }: { children: ReactNode }) {
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [deleteState, setDeleteState] = useState<DeleteConfirmState | null>(null)

  const showSuccess = useCallback((msg: string) => {
    setSuccessMessage(msg)
  }, [])

  const showDeleteConfirm = useCallback((message: string, onConfirm: () => void) => {
    setDeleteState({ message, onConfirm })
  }, [])

  const handleSuccessClose = useCallback(() => {
    setSuccessMessage(null)
  }, [])

  const handleDeleteConfirm = useCallback(() => {
    deleteState?.onConfirm()
    setDeleteState(null)
  }, [deleteState])

  const handleDeleteCancel = useCallback(() => {
    setDeleteState(null)
  }, [])

  return (
    <SuccessModalContext.Provider value={{ showSuccess, showDeleteConfirm }}>
      {children}
      {successMessage && <SuccessModal message={successMessage} onClose={handleSuccessClose} />}
      {deleteState && (
        <DeleteConfirmModal
          message={deleteState.message}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </SuccessModalContext.Provider>
  )
}

export function useSuccessModal() {
  return useContext(SuccessModalContext)
}
