"use client"

import { useState } from "react"
import { DocumentsHeader } from "./documents-header"
import { DocumentsTable } from "./documents-table"
import { AddDocumentModal } from "./add-document-modal"
import { EditDocumentModal } from "./edit-document-modal"
import { ViewDocumentModal } from "./view-document-modal"
import type { Document } from "@/lib/pocketbase/types"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { deleteDocument } from "@/app/actions/documents"

interface DocumentsClientProps {
  initialDocuments: Document[]
  userId: string
}

export function DocumentsClient({ initialDocuments, userId }: DocumentsClientProps) {
  const [documents, setDocuments] = useState<Document[]>(initialDocuments)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const { toast } = useToast()
  const { showSuccess, showDeleteConfirm } = useSuccessModal()

  const filteredDocuments = documents.filter(
    (doc) =>
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.description && doc.description.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const handleAddDocument = (newDocument: Document) => {
    setDocuments([newDocument, ...documents])
    setIsAddModalOpen(false)
    showSuccess("Document Added Successfully")
  }

  const handleUpdateDocument = (updatedDocument: Document) => {
    setDocuments(documents.map((doc) => (doc.id === updatedDocument.id ? updatedDocument : doc)))
    setIsEditModalOpen(false)
    setSelectedDocument(null)
    showSuccess("Document Updated Successfully")
  }

  const openDeleteConfirm = (document: Document) => {
    showDeleteConfirm(`Are you sure you want to Delete "${document.title}"?`, async () => {
      try {
        const result = await deleteDocument({ id: document.id })
        if (result.success) {
          setDocuments((prev) => prev.filter((d) => d.id !== document.id))
          showSuccess("Document Deleted Successfully")
        } else {
          toast({ title: "Error", description: result.error || "Failed to delete document.", variant: "destructive" })
        }
      } catch {
        toast({ title: "Error", description: "An unexpected error occurred.", variant: "destructive" })
      }
    })
  }

  return (
    <div className="space-y-6">
      <DocumentsHeader
        onAddNew={() => setIsAddModalOpen(true)}
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
        documentsCount={documents.length}
      />

      <DocumentsTable
        documents={filteredDocuments}
        onEdit={(doc) => { setSelectedDocument(doc); setIsEditModalOpen(true) }}
        onDelete={openDeleteConfirm}
        onView={(doc) => { setSelectedDocument(doc); setIsViewModalOpen(true) }}
      />

      {isAddModalOpen && (
        <AddDocumentModal
          open={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddDocument}
          userId={userId}
        />
      )}

      {isEditModalOpen && selectedDocument && (
        <EditDocumentModal
          open={isEditModalOpen}
          onClose={() => { setIsEditModalOpen(false); setSelectedDocument(null) }}
          onUpdate={handleUpdateDocument}
          document={selectedDocument}
        />
      )}

      {isViewModalOpen && selectedDocument && (
        <ViewDocumentModal
          open={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedDocument(null) }}
          document={selectedDocument}
        />
      )}
    </div>
  )
}
