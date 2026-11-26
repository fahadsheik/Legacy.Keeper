"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateFamilyDocument } from "@/app/actions/family-vaults"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { FileUp, Loader2, X } from "lucide-react"
import type { FamilyDocument } from "@/lib/pocketbase/types"
import { today } from "@/lib/utils/age-validation"
import { FileViewerModal } from "@/components/file-viewer-modal"

interface EditDocumentModalProps {
  isOpen: boolean
  onClose: () => void
  document: FamilyDocument
  familyMemberId: string
}

async function uploadFileAndGetUrl(file: File): Promise<string> {
  const body = new FormData()
  body.append("file", file, file.name)
  const res = await fetch("/api/storage/upload", { method: "POST", body })
  const json = await res.json()
  if (!res.ok || !json.url) throw new Error(json.error ?? "File upload failed")
  return json.url as string
}

export function EditDocumentModal({ isOpen, onClose, document, familyMemberId }: EditDocumentModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)
  const [category, setCategory] = useState<string>(document.document_category || "")
  const { toast } = useToast()
  const { showSuccess } = useSuccessModal()

  const formatDateForInput = (d: string | null) => {
    if (!d) return ""
    try { return new Date(d).toISOString().split("T")[0] } catch { return "" }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 10 MB.", variant: "destructive" })
      e.target.value = ""
      return
    }
    setSelectedFile(file)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const form = e.currentTarget
      const formData = new FormData()
      formData.set("documentTitle", (form.elements.namedItem("documentTitle") as HTMLInputElement).value)
      formData.set("documentCategory", category)
      formData.set("documentDate", (form.elements.namedItem("documentDate") as HTMLInputElement).value)
      formData.set("description", (form.elements.namedItem("description") as HTMLTextAreaElement).value)

      if (selectedFile) {
        const url = await uploadFileAndGetUrl(selectedFile)
        formData.set("attachmentUrl", url)
      }

      const result = await updateFamilyDocument(document.id, familyMemberId, formData)
      if (result.success) {
        onClose()
        showSuccess("Document Saved Successfully")
        window.location.reload()
      } else {
        toast({ title: "Error", description: result.error || "Failed to update document.", variant: "destructive" })
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "An unexpected error occurred.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto rounded-xl">
          <DialogHeader>
            <DialogTitle>Edit Document</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="documentTitle">Document Title <span className="text-red-500">*</span></Label>
              <Input id="documentTitle" name="documentTitle" defaultValue={document.document_title} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="documentCategory">Document Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Personal Docs">Personal Docs</SelectItem>
                  <SelectItem value="Government">Government</SelectItem>
                  <SelectItem value="Education">Education</SelectItem>
                  <SelectItem value="Other Docs">Other Docs</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="documentDate">Document Date</Label>
              <Input id="documentDate" name="documentDate" type="date" max={today()} min="1900-01-01" defaultValue={formatDateForInput(document.document_date)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" rows={3} defaultValue={document.description || ""} />
            </div>
            <div className="space-y-2">
              <Label>Attachment <span className="text-xs text-gray-400 font-normal">(PDF, JPG, PNG — max 10 MB)</span></Label>
              {document.attachment_url && !selectedFile && (
                <div className="flex items-center justify-between rounded-md border p-2 bg-gray-50 mb-2">
                  <span className="text-sm text-gray-600 truncate">{document.attachment_url.split("/").pop()}</span>
                  <Button type="button" variant="ghost" size="sm" className="text-blue-600 shrink-0" onClick={() => setViewerUrl(document.attachment_url!)}>
                    View
                  </Button>
                </div>
              )}
              {selectedFile ? (
                <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
                  <span className="text-sm text-gray-700 truncate">{selectedFile.name}</span>
                  <button type="button" onClick={() => setSelectedFile(null)} className="ml-2 text-gray-400 hover:text-red-500">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label htmlFor="attachment-edit" className="flex flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-gray-300 p-4 cursor-pointer hover:border-gray-400 transition-colors">
                  <FileUp className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-600">{document.attachment_url ? "Replace file" : "Click to browse"}</span>
                  <input type="file" id="attachment-edit" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} />
                </label>
              )}
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Updating...</> : "Update"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {viewerUrl && <FileViewerModal url={viewerUrl} title={document.document_title || "Document"} onClose={() => setViewerUrl(null)} />}
    </>
  )
}
