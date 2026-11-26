"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import type { Document } from "@/lib/pocketbase/types"
import { FileViewerModal } from "@/components/file-viewer-modal"

interface ViewDocumentModalProps {
  open: boolean
  onClose: () => void
  document: Document
}

export function ViewDocumentModal({ open, onClose, document }: ViewDocumentModalProps) {
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[780px] p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="px-8 pt-7 pb-4 border-b">
            <DialogTitle className="text-xl font-bold text-gray-900">View Document</DialogTitle>
          </DialogHeader>

          <div className="px-8 py-6 grid grid-cols-2 gap-x-8 gap-y-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-800">Document Title</label>
              <input
                readOnly
                value={document.title || ""}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-800">Document Category</label>
              <input
                readOnly
                value={document.document_type || ""}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-800">Description</label>
              <textarea
                readOnly
                value={document.description || ""}
                rows={5}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 outline-none resize-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-800">Attach Documents</label>
              <div className="w-full h-[130px] rounded-md border-2 border-dashed border-blue-300 bg-blue-50 flex items-center justify-center overflow-hidden">
                {document.attachment_url ? (
                  <button
                    type="button"
                    onClick={() => setViewerUrl(document.attachment_url!)}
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
            <Button variant="outline" onClick={onClose} className="px-8 rounded-lg">Cancel</Button>
            <Button onClick={onClose} className="px-8 rounded-lg bg-[#0a2642] hover:bg-[#0d3057] text-white">Save</Button>
          </div>
        </DialogContent>
      </Dialog>

      {viewerUrl && (
        <FileViewerModal url={viewerUrl} title={document.title || "Document"} onClose={() => setViewerUrl(null)} />
      )}
    </>
  )
}
