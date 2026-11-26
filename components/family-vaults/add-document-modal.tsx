"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { addFamilyDocument } from "@/app/actions/family-vaults"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { FileUp, Loader2, X } from "lucide-react"
import { today } from "@/lib/utils/age-validation"

interface AddDocumentModalProps {
  isOpen: boolean
  onClose: () => void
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

export function AddDocumentModal({ isOpen, onClose, familyMemberId }: AddDocumentModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [category, setCategory] = useState<string>("")
  const { toast } = useToast()
  const { showSuccess } = useSuccessModal()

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

      // Upload file client-side first, then pass URL to server action
      if (selectedFile) {
        const url = await uploadFileAndGetUrl(selectedFile)
        formData.set("attachmentUrl", url)
      }

      const result = await addFamilyDocument(familyMemberId, formData)

      if (result.success) {
        onClose()
        showSuccess("Document Added Successfully")
        window.location.reload()
      } else {
        toast({ title: "Error", description: result.error || "Failed to add document.", variant: "destructive" })
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "An unexpected error occurred.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Document</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="documentTitle">Document Title <span className="text-red-500">*</span></Label>
            <Input id="documentTitle" name="documentTitle" required />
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
            <Input id="documentDate" name="documentDate" type="date" max={today()} min="1900-01-01" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={3} />
          </div>
          <div className="space-y-2">
            <Label>Attach Document <span className="text-xs text-gray-400 font-normal">(PDF, JPG, PNG — max 10 MB)</span></Label>
            {selectedFile ? (
              <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
                <span className="text-sm text-gray-700 truncate">{selectedFile.name}</span>
                <button type="button" onClick={() => setSelectedFile(null)} className="ml-2 text-gray-400 hover:text-red-500">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label htmlFor="attachment" className="flex flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-gray-300 p-5 cursor-pointer hover:border-gray-400 transition-colors">
                <FileUp className="h-6 w-6 text-gray-400" />
                <span className="text-sm font-medium text-gray-600">Click to browse or drag & drop</span>
                <span className="text-xs text-gray-400">PDF, JPG, PNG — max 10 MB</span>
                <input type="file" id="attachment" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} />
              </label>
            )}
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Adding...</> : "Add"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
