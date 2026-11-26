"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { FileText, Pencil, Trash2, Eye, Plus, FileImage, FileIcon as FilePdf } from "lucide-react"
import Link from "next/link"
import { AddDocumentModal } from "./add-document-modal"
import { EditDocumentModal } from "./edit-document-modal"
import { DeleteDocumentModal } from "./delete-document-modal"
import { EditMemberModal } from "./edit-member-modal"
import { DeleteMemberModal } from "./delete-member-modal"
import type { FamilyMember, FamilyDocument } from "@/lib/pocketbase/types"
import { FileViewerModal } from "@/components/file-viewer-modal"
import { format } from "date-fns"

interface FamilyMemberDetailClientProps {
  member: FamilyMember
  documents: FamilyDocument[]
}

export function FamilyMemberDetailClient({ member, documents: initialDocuments }: FamilyMemberDetailClientProps) {
  const [documents] = useState<FamilyDocument[]>(initialDocuments)
  const [isAddDocModalOpen, setIsAddDocModalOpen] = useState(false)
  const [isEditMemberModalOpen, setIsEditMemberModalOpen] = useState(false)
  const [isDeleteMemberModalOpen, setIsDeleteMemberModalOpen] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<FamilyDocument | null>(null)
  const [isEditDocModalOpen, setIsEditDocModalOpen] = useState(false)
  const [isDeleteDocModalOpen, setIsDeleteDocModalOpen] = useState(false)
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)
  const [viewerTitle, setViewerTitle] = useState("")

  const m = member as any

  const safeDate = (d: string | null) => {
    if (!d) return "—"
    try { return format(new Date(d), "dd-MM-yyyy") } catch { return "—" }
  }

  const getDocumentIcon = (doc: FamilyDocument) => {
    if (!doc.attachment_url) return <FileText className="h-4 w-4" />
    const url = doc.attachment_url.toLowerCase()
    if (url.includes(".pdf")) return <FilePdf className="h-4 w-4 text-red-500" />
    if (url.match(/\.(jpg|jpeg|png|gif|webp)/)) return <FileImage className="h-4 w-4 text-blue-500" />
    return <FileText className="h-4 w-4" />
  }

  // Government records: docs whose category contains "government" or common gov-ID keywords
  const GOV_KEYWORDS = ["government", "aadhaar", "aadhar", "passport", "pan", "voter", "driving", "license", "birth certificate", "death certificate", "ration", "national id"]
  const govDocs = documents.filter((doc) => {
    const cat = (doc.document_category || "").toLowerCase()
    const title = (doc.document_title || "").toLowerCase()
    return GOV_KEYWORDS.some((kw) => cat.includes(kw) || title.includes(kw))
  })

  return (
    <>
      <div className="flex flex-col space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm">
          <Link href="/dashboard/family-vaults" className="text-muted-foreground hover:text-foreground">
            Family Vault
          </Link>
          <span className="text-muted-foreground">&gt;</span>
          <span>{member.member_name}</span>
        </div>

        {/* Profile Details */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Profile Details</h2>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" className="flex items-center gap-1" onClick={() => setIsEditMemberModalOpen(true)}>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Button>
              <Button variant="outline" size="sm" className="flex items-center gap-1 text-red-600 hover:text-red-700" onClick={() => setIsDeleteMemberModalOpen(true)}>
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-4">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Full Name</p>
              <p className="mt-1 font-medium">{member.member_name}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Relationship</p>
              <p className="mt-1">{m.relationship || "—"}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Date of Birth</p>
              <p className="mt-1">{safeDate(m.dob)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Gender</p>
              <p className="mt-1">{m.gender || "—"}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Contact Number</p>
              <p className="mt-1">{member.contact_number || "—"}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Address</p>
              <p className="mt-1">{m.address || "—"}</p>
            </div>
            {m.description && (
              <div className="md:col-span-3">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Notes</p>
                <p className="mt-1 text-sm whitespace-pre-wrap">{m.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Government Records Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Government Records</h2>
          {govDocs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {govDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-start gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3"
                >
                  <div className="mt-0.5 shrink-0">{getDocumentIcon(doc)}</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{doc.document_title}</p>
                    {doc.document_category && (
                      <p className="text-xs text-muted-foreground mt-0.5">{doc.document_category}</p>
                    )}
                    {doc.document_date && (
                      <p className="text-xs text-muted-foreground">{safeDate(doc.document_date)}</p>
                    )}
                  </div>
                  {doc.attachment_url && (
                    <button
                      className="shrink-0 text-blue-600 hover:text-blue-800"
                      title="View"
                      onClick={() => { setViewerUrl(doc.attachment_url!); setViewerTitle(doc.document_title || "Document") }}
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No government records found. Add documents with categories like "Government ID", "Passport", "Aadhaar", etc.
            </p>
          )}
        </div>

        {/* Documents Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Documents ({documents.length})</h2>
            <Button className="flex items-center gap-1" onClick={() => setIsAddDocModalOpen(true)}>
              <Plus className="h-4 w-4" /> Add Document
            </Button>
          </div>

          {documents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left py-2 px-4 font-medium text-gray-500">Date</th>
                    <th className="text-left py-2 px-4 font-medium text-gray-500">Title</th>
                    <th className="text-left py-2 px-4 font-medium text-gray-500">Category</th>
                    <th className="text-left py-2 px-4 font-medium text-gray-500">Description</th>
                    <th className="text-center py-2 px-4 font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-500">{safeDate(doc.document_date)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {getDocumentIcon(doc)}
                          <span className="font-medium">{doc.document_title}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-500">{doc.document_category || "—"}</td>
                      <td className="py-3 px-4 text-gray-500 max-w-xs truncate">{doc.description || "—"}</td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            disabled={!doc.attachment_url}
                            onClick={() => { if (doc.attachment_url) { setViewerUrl(doc.attachment_url); setViewerTitle(doc.document_title || "Document") } }}
                            title={doc.attachment_url ? "View Document" : "No attachment"}
                          >
                            <Eye className={`h-4 w-4 ${doc.attachment_url ? "text-blue-600" : "text-gray-300"}`} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setSelectedDocument(doc); setIsEditDocModalOpen(true) }}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600" onClick={() => { setSelectedDocument(doc); setIsDeleteDocModalOpen(true) }}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-lg">
              <FileText className="h-10 w-10 text-gray-300 mb-2" />
              <p className="text-sm text-muted-foreground">No documents yet. Add one to get started.</p>
            </div>
          )}
        </div>
      </div>

      {/* Glazed file viewer */}
      {viewerUrl && (
        <FileViewerModal url={viewerUrl} title={viewerTitle} onClose={() => setViewerUrl(null)} />
      )}

      <AddDocumentModal isOpen={isAddDocModalOpen} onClose={() => setIsAddDocModalOpen(false)} familyMemberId={member.id} />
      <EditMemberModal isOpen={isEditMemberModalOpen} onClose={() => setIsEditMemberModalOpen(false)} member={member} />
      <DeleteMemberModal isOpen={isDeleteMemberModalOpen} onClose={() => setIsDeleteMemberModalOpen(false)} memberId={member.id} memberName={member.member_name || "this member"} />

      {selectedDocument && (
        <>
          <EditDocumentModal
            isOpen={isEditDocModalOpen}
            onClose={() => { setIsEditDocModalOpen(false); setSelectedDocument(null) }}
            document={selectedDocument}
            familyMemberId={member.id}
          />
          <DeleteDocumentModal
            isOpen={isDeleteDocModalOpen}
            onClose={() => { setIsDeleteDocModalOpen(false); setSelectedDocument(null) }}
            documentId={selectedDocument.id}
            documentTitle={selectedDocument.document_title || "this document"}
            familyMemberId={member.id}
          />
        </>
      )}
    </>
  )
}
