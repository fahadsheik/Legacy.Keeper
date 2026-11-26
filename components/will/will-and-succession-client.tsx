"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Plus, BookOpen, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Eye, Trash2, Pencil, Info } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { format, parseISO } from "date-fns"
import { addWill, updateWill, deleteWill } from "@/app/actions/will"
import { today, isFutureDate } from "@/lib/utils/age-validation"
import { FileViewerModal } from "@/components/file-viewer-modal"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const guides = [
  { title: "10 checklist for creating a will", icon: "📝" },
  { title: "Why will is Important", icon: "❗" },
  { title: "Indian Legal System", icon: "⚖️" },
  { title: "Types of Wills", icon: "🔷" },
  { title: "Inheritance Planning", icon: "📅" },
  { title: "History of Wills", icon: "🕰️" },
]

interface WillAndSuccessionClientProps {
  initialWills: any[]
  userId: string
}

export function WillAndSuccessionClient({ initialWills, userId }: WillAndSuccessionClientProps) {
  const [showGuides, setShowGuides] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [form, setForm] = useState({
    title: "",
    date: "",
    lawyerName: "",
    lawyerNumber: "",
    description: "",
    file: null as File | null,
  })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const { showSuccess, showDeleteConfirm } = useSuccessModal()
  const [wills, setWills] = useState<any[]>(initialWills)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const totalPages = Math.max(1, Math.ceil(wills.length / itemsPerPage))
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentWills = wills.slice(indexOfFirstItem, indexOfLastItem)
  const [viewWill, setViewWill] = useState<any | null>(null)
  const [deleteWillModal, setDeleteWillModal] = useState<any | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [editWill, setEditWill] = useState<any | null>(null)
  const [editForm, setEditForm] = useState({
    title: "",
    date: "",
    lawyerName: "",
    lawyerNumber: "",
    description: "",
    file: null as File | null,
    attachment_url: null as string | null,
  })
  const editFileInputRef = useRef<HTMLInputElement>(null)
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setForm((prev) => ({ ...prev, file: e.target.files![0] }))
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setForm((prev) => ({ ...prev, file: e.dataTransfer.files[0] }))
    }
  }

  const handleRemoveFile = () => {
    setForm((prev) => ({ ...prev, file: null }))
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function handleAddWill(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setAdding(true)
    
    try {
      const formData = new FormData()
      formData.append("title", form.title)
      formData.append("creation_date", form.date)
      formData.append("lawyer_name", form.lawyerName)
      formData.append("lawyer_number", form.lawyerNumber)
      formData.append("description", form.description)
      if (form.file) {
        formData.append("attachment", form.file)
      }

      const result = await addWill(formData)
      
      if (result.success) {
        setForm({ title: "", date: "", lawyerName: "", lawyerNumber: "", description: "", file: null })
        setShowAddModal(false)
        showSuccess("Will Added Successfully")
        window.location.reload()
      } else {
        toast({ title: "Error", description: result.error || "Failed to add will.", variant: "destructive" })
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to add will.", variant: "destructive" })
    } finally {
      setAdding(false)
    }
  }

  async function handleDeleteWill(willId: string) {
    setDeleting(true)
    try {
      const result = await deleteWill(willId)
      if (result.success) {
        setDeleteWillModal(null)
        showSuccess("Will Deleted Successfully")
        window.location.reload()
      } else {
        toast({ title: "Error", description: result.error || "Failed to delete will.", variant: "destructive" })
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to delete will.", variant: "destructive" })
    } finally {
      setDeleting(false)
    }
  }

  function openDeleteConfirm(will: any) {
    showDeleteConfirm("Are you sure you want to Delete this Will?", () => handleDeleteWill(will.id))
  }

  // Edit handlers
  function openEditModal(will: any) {
    setEditWill(will)
    setEditForm({
      title: will.title || "",
      date: will.creation_date || "",
      lawyerName: will.lawyer_name || "",
      lawyerNumber: will.lawyer_number || "",
      description: will.description || "",
      file: null,
      attachment_url: will.attachment_url || null,
    })
  }

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setEditForm((prev) => ({ ...prev, file: e.target.files![0] }))
    }
  }

  const handleEditRemoveFile = () => {
    setEditForm((prev) => ({ ...prev, file: null }))
    if (editFileInputRef.current) editFileInputRef.current.value = ""
  }

  async function handleEditWillSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setEditing(true)
    
    try {
      const formData = new FormData()
      formData.append("id", editWill.id)
      formData.append("title", editForm.title)
      formData.append("creation_date", editForm.date)
      formData.append("lawyer_name", editForm.lawyerName)
      formData.append("lawyer_number", editForm.lawyerNumber)
      formData.append("description", editForm.description)
      if (editForm.file) {
        formData.append("attachment", editForm.file)
      }

      const result = await updateWill(formData)
      
      if (result.success) {
        setEditWill(null)
        showSuccess("Changes Saved Successfully")
        window.location.reload()
      } else {
        toast({ title: "Error", description: result.error || "Failed to update will.", variant: "destructive" })
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to update will.", variant: "destructive" })
    } finally {
      setEditing(false)
    }
  }

  return (
    <>
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-6 gap-4">
        <div className="flex items-start gap-3 flex-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button className="mt-1 text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
                  <Info className="h-5 w-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-sm">
                <p className="text-sm">
                  Create and manage your legal will documents and succession plans to ensure your assets and responsibilities are distributed according to your wishes.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <div>
            <h1 className="text-2xl font-bold">Will and Succession Plans</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Create and manage your legal will documents and succession plans to ensure your assets and responsibilities are distributed according to your wishes.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowGuides((v) => !v)}>
            <BookOpen className="mr-2 h-5 w-5" />
            {showGuides ? "Hide Guides" : "View Guides"}
          </Button>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="mr-2 h-5 w-5" />
            Add New Will
          </Button>
        </div>
      </div>

      {/* Add New Will Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-2xl w-full">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle>Add New Will</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowAddModal(false)}>
              <X className="h-6 w-6" />
            </Button>
          </DialogHeader>
          <form onSubmit={handleAddWill} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Will Title</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Will Creation Date</label>
                <Input
                  type="date"
                  max={today()}
                  min="1900-01-01"
                  value={form.date}
                  onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Lawyer Name</label>
                <Input
                  value={form.lawyerName}
                  onChange={(e) => setForm((prev) => ({ ...prev, lawyerName: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Lawyer Number</label>
                <Input
                  value={form.lawyerNumber}
                  onChange={(e) => setForm((prev) => ({ ...prev, lawyerNumber: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="flex gap-8 items-start">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1 mt-0">Will Description</label>
                <Textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  required
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">Attach Documents</label>
                <div
                  className="border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center min-h-[140px] bg-gray-50"
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                >
                  {form.file ? (
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-sm text-gray-700">{form.file.name}</span>
                      <Button variant="outline" size="sm" onClick={handleRemoveFile}>
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <>
                      <span className="text-gray-400 mb-2">Drag & Drop files here</span>
                      <span className="text-xs text-gray-400 mb-2">Supported format: pdf, jpg, jpeg.</span>
                      <label htmlFor="will-file-upload">
                        <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()}>
                          Browse Files
                        </Button>
                        <input
                          id="will-file-upload"
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf,.jpg,.jpeg"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                      </label>
                    </>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter className="flex flex-row justify-end gap-2 mt-4">
              <Button type="button" variant="outline" onClick={() => setShowAddModal(false)} disabled={adding}>
                Cancel
              </Button>
              <Button type="submit" disabled={adding}>
                {adding ? "Adding..." : "Add"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {showGuides ? (
        <div>
          <h2 className="text-lg font-semibold mb-4">Help Guides</h2>
          <div className="flex flex-wrap gap-4 mb-8">
            {guides.map((guide) => (
              <div
                key={guide.title}
                className="flex flex-col items-center justify-center w-48 h-32 bg-gray-100 rounded-lg shadow hover:shadow-md transition p-4 cursor-pointer"
              >
                <div className="text-3xl mb-2">{guide.icon}</div>
                <div className="text-center font-medium text-gray-700 text-sm">{guide.title}</div>
              </div>
            ))}
          </div>
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Will and Succession Plans</h3>
            <p className="text-gray-700 mb-2">
              A will is a legal document that outlines how a person's assets and responsibilities will be managed and distributed after their death. It ensures that the individual's wishes are carried out, providing clarity and reducing potential disputes among family members and beneficiaries. Succession planning, on the other hand, goes beyond the preparation of a will; it involves creating a structured approach to transferring leadership roles, responsibilities, or ownership of assets within a family, business, or organization. Together, a well-prepared will and a comprehensive succession plan can secure a smooth transition, protect loved ones, and preserve the legacy of the individual.
            </p>
            <p className="text-gray-700">
              A comprehensive will ensures that your assets are distributed according to your wishes and helps prevent disputes among beneficiaries. Succession planning, on the other hand, provides a structured roadmap for transferring control and ownership of your business or other key assets. This dual approach not only preserves your legacy but also minimizes potential legal complications, tax liabilities, and emotional stress for your loved ones. Engaging legal and financial professionals during this process is crucial to ensure compliance with applicable laws and to optimize the outcomes for all parties involved.
            </p>
          </div>
        </div>
      ) : (
        <div>
          <div className="bg-white rounded-lg shadow p-6">
            {wills.length === 0 ? (
              <div className="text-center text-gray-500">No wills found. Add a new will to get started.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm font-medium text-gray-500">
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Will Title</th>
                      <th className="px-6 py-3">Lawyer Name</th>
                      <th className="px-6 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentWills.length > 0 ? (
                      currentWills.map((will) => (
                        <tr key={will.id} className="border-b text-sm hover:bg-gray-50">
                          <td className="px-6 py-4">{will.creation_date ? format(parseISO(will.creation_date), "dd-MM-yyyy") : "-"}</td>
                          <td className="px-6 py-4">{will.title}</td>
                          <td className="px-6 py-4">{will.lawyer_name || "-"}</td>
                          <td className="px-6 py-4 flex gap-2 items-center">
                            <button onClick={() => setViewWill(will)} className="text-blue-600 hover:text-blue-800" title="View">
                              <Eye className="h-5 w-5" />
                            </button>
                            <button onClick={() => openEditModal(will)} className="text-green-600 hover:text-green-800" title="Edit">
                              <Pencil className="h-5 w-5" />
                            </button>
                            <button onClick={() => openDeleteConfirm(will)} className="text-red-600 hover:text-red-800" title="Delete">
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                          No wills found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {/* Pagination */}
            {wills.length > 0 && (
              <div className="flex items-center justify-center border-t px-4 py-3">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`h-8 w-8 rounded-full text-sm ${
                        currentPage === page ? "bg-blue-600 text-white" : "text-gray-500 hover:bg-gray-100"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                  >
                    <ChevronsRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* View Will Modal */}
      <Dialog open={!!viewWill} onOpenChange={() => setViewWill(null)}>
        <DialogContent className="sm:max-w-[780px] p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="px-8 pt-7 pb-4 border-b">
            <DialogTitle className="text-xl font-bold text-gray-900">View Will & Succession</DialogTitle>
          </DialogHeader>
          {viewWill && (
            <>
              <div className="px-8 py-6 grid grid-cols-2 gap-x-8 gap-y-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-gray-800">Will Title</label>
                  <input readOnly value={viewWill.title || ""} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 outline-none" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-gray-800">Will Creation Date</label>
                  <input readOnly value={viewWill.creation_date ? format(parseISO(viewWill.creation_date), "dd-MM-yyyy") : "-"} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 outline-none" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-gray-800">Lawyer Name</label>
                  <input readOnly value={viewWill.lawyer_name || "-"} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 outline-none" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-gray-800">Lawyer Number</label>
                  <input readOnly value={viewWill.lawyer_number || "-"} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 outline-none" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-gray-800">Description</label>
                  <textarea readOnly value={viewWill.description || ""} rows={5} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 outline-none resize-none" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-gray-800">Attach Documents</label>
                  <div className="w-full h-[130px] rounded-md border-2 border-dashed border-blue-300 bg-blue-50 flex items-center justify-center overflow-hidden">
                    {viewWill.attachment_url ? (
                      <button
                        type="button"
                        onClick={() => setViewerUrl(viewWill.attachment_url)}
                        className="flex flex-col items-center gap-2 text-blue-600 hover:underline text-sm"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        View Attachment
                      </button>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        <span className="text-xs">No attachment</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="border-t px-8 py-5 flex justify-end gap-3">
                <Button variant="outline" onClick={() => setViewWill(null)} className="px-8 rounded-lg">Cancel</Button>
                <Button onClick={() => setViewWill(null)} className="px-8 rounded-lg bg-[#0a2642] hover:bg-[#0d3057] text-white">Save</Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Will Modal */}
      <Dialog open={!!editWill} onOpenChange={() => setEditWill(null)}>
        <DialogContent className="max-w-2xl w-full">
          <DialogHeader>
            <DialogTitle>Edit Will</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditWillSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Will Title</label>
                <Input
                  value={editForm.title}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Will Creation Date</label>
                <Input
                  type="date"
                  max={today()}
                  min="1900-01-01"
                  value={editForm.date}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, date: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Lawyer Name</label>
                <Input
                  value={editForm.lawyerName}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, lawyerName: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Lawyer Number</label>
                <Input
                  value={editForm.lawyerNumber}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, lawyerNumber: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="flex gap-8 items-start">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1 mt-0">Will Description</label>
                <Textarea
                  rows={4}
                  value={editForm.description}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                  required
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">Attach Documents</label>
                <div
                  className="border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center min-h-[140px] bg-gray-50"
                  onDrop={(e) => {
                    e.preventDefault()
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      setEditForm((prev) => ({ ...prev, file: e.dataTransfer.files[0] }))
                    }
                  }}
                  onDragOver={(e) => e.preventDefault()}
                >
                  {editForm.file ? (
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-sm text-gray-700">{editForm.file.name}</span>
                      <Button variant="outline" size="sm" onClick={handleEditRemoveFile}>
                        Remove
                      </Button>
                    </div>
                  ) : editForm.attachment_url ? (
                    <div className="flex flex-col items-center gap-2">
                      <button type="button" onClick={() => setViewerUrl(editForm.attachment_url)} className="text-blue-600 underline">View Current</button>
                      <label htmlFor="edit-will-file-upload">
                        <Button type="button" variant="secondary" onClick={() => editFileInputRef.current?.click()}>
                          Change File
                        </Button>
                        <input
                          id="edit-will-file-upload"
                          ref={editFileInputRef}
                          type="file"
                          accept=".pdf,.jpg,.jpeg"
                          className="hidden"
                          onChange={handleEditFileChange}
                        />
                      </label>
                    </div>
                  ) : (
                    <>
                      <span className="text-gray-400 mb-2">Drag & Drop files here</span>
                      <span className="text-xs text-gray-400 mb-2">Supported format: pdf, jpg, jpeg.</span>
                      <label htmlFor="edit-will-file-upload">
                        <Button type="button" variant="secondary" onClick={() => editFileInputRef.current?.click()}>
                          Browse Files
                        </Button>
                        <input
                          id="edit-will-file-upload"
                          ref={editFileInputRef}
                          type="file"
                          accept=".pdf,.jpg,.jpeg"
                          className="hidden"
                          onChange={handleEditFileChange}
                        />
                      </label>
                    </>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter className="flex flex-row justify-end gap-2 mt-4">
              <Button type="button" variant="outline" onClick={() => setEditWill(null)} disabled={editing}>
                Cancel
              </Button>
              <Button type="submit" disabled={editing}>
                {editing ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

    </div>

    {viewerUrl && <FileViewerModal url={viewerUrl} title="Attachment" onClose={() => setViewerUrl(null)} />}
    </>
  )
}