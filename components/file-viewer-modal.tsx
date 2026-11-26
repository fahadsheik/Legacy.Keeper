"use client"

import { useEffect } from "react"
import { X, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

interface FileViewerModalProps {
  url: string | null
  title?: string
  onClose: () => void
}

function getFileType(url: string): "image" | "pdf" | "unknown" {
  const clean = url.split("?")[0].toLowerCase()
  if (/\.(jpg|jpeg|png|gif|webp)$/.test(clean)) return "image"
  if (/\.pdf$/.test(clean)) return "pdf"
  return "unknown"
}

export function FileViewerModal({ url, title = "Attachment", onClose }: FileViewerModalProps) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [onClose])

  if (!url) return null

  const fileType = getFileType(url)
  const filename = url.split("/").pop()?.split("?")[0] || "attachment"

  const handleDownload = () => {
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.target = "_blank"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    // Backdrop — click anywhere outside the panel to close
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ backdropFilter: "blur(6px)", backgroundColor: "rgba(0,0,0,0.55)" }}
      onClick={onClose}
    >
      {/* Panel — stop propagation so clicking inside doesn't close */}
      <div
        className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b shrink-0">
          <span className="font-semibold text-gray-800 truncate max-w-[70%]">{title}</span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-1" />
              Download
            </Button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 transition-colors"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto flex items-center justify-center bg-gray-50 p-4 min-h-[300px]">
          {fileType === "image" && (
            <img
              src={url}
              alt={title}
              className="max-w-full max-h-[75vh] object-contain rounded"
            />
          )}
          {fileType === "pdf" && (
            <iframe
              src={url}
              title={title}
              className="w-full h-[75vh] rounded border-0"
            />
          )}
          {fileType === "unknown" && (
            <div className="text-center py-12 text-gray-500">
              <p className="mb-4">This file type cannot be previewed.</p>
              <Button onClick={handleDownload}>Download File</Button>
            </div>
          )}
        </div>

        {/* Footer hint */}
        <p className="text-center text-xs text-gray-400 py-2 shrink-0">
          Click outside or press Esc to close
        </p>
      </div>
    </div>
  )
}
