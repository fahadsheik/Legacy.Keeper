"use client"

import type React from "react"
import { useState, useRef } from "react"
import { UploadCloud, X, FileText, Image } from "lucide-react"
import { useToast } from "./ui/use-toast"

const MAX_SIZE = 10 * 1024 * 1024 // 10 MB
const DEFAULT_ACCEPT = ".pdf,.jpg,.jpeg,.png"
const ALLOWED_MIME = ["application/pdf", "image/jpeg", "image/jpg", "image/png"]

interface FileUploadProps {
  bucket?: string
  onUploadComplete?: (url: string) => void
  onFileChange?: (file: File | null) => void
  accept?: string
  maxSize?: number
  name?: string
}

export function FileUpload({
  bucket,
  onUploadComplete,
  onFileChange,
  accept = DEFAULT_ACCEPT,
  maxSize = MAX_SIZE,
  name = "file",
}: FileUploadProps) {
  const [fileName, setFileName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const validate = (file: File): string | null => {
    if (file.size > maxSize) {
      return `File is too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)} MB.`
    }
    // Check MIME type against allowed list
    if (!ALLOWED_MIME.includes(file.type)) {
      return "Only PDF, JPG, and PNG files are allowed."
    }
    return null
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const validationError = validate(file)
    if (validationError) {
      setError(validationError)
      setFileName("")
      if (fileInputRef.current) fileInputRef.current.value = ""
      toast({ title: "Invalid file", description: validationError, variant: "destructive" })
      return
    }

    setError(null)
    setFileName(file.name)

    if (onFileChange) {
      onFileChange(file)
    } else if (onUploadComplete) {
      // Signal the file is ready — actual upload happens when the form is submitted
      // Pass a temporary object URL so callers can preview if needed
      onUploadComplete(URL.createObjectURL(file))
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file) return

    const validationError = validate(file)
    if (validationError) {
      setError(validationError)
      toast({ title: "Invalid file", description: validationError, variant: "destructive" })
      return
    }

    setError(null)
    setFileName(file.name)
    if (onFileChange) onFileChange(file)
  }

  const handleClear = () => {
    setFileName("")
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
    if (onFileChange) onFileChange(null)
  }

  const fileIcon = fileName.endsWith(".pdf") ? (
    <FileText className="h-5 w-5 text-red-500" />
  ) : (
    <Image className="h-5 w-5 text-blue-500" />
  )

  return (
    <div className="w-full space-y-1">
      <input
        type="file"
        id={`file-upload-${name}`}
        name={name}
        className="hidden"
        onChange={handleFileChange}
        ref={fileInputRef}
        accept={accept}
      />

      {fileName ? (
        <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            {fileIcon}
            <span className="text-sm text-gray-700 truncate">{fileName}</span>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="ml-2 shrink-0 text-gray-400 hover:text-gray-600"
            aria-label="Remove file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center cursor-pointer hover:border-gray-400 transition-colors"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex flex-col items-center justify-center gap-1">
            <UploadCloud className="h-6 w-6 text-gray-400" />
            <p className="text-sm font-medium text-gray-600">Drag & drop or click to browse</p>
            <p className="text-xs text-gray-400">PDF, JPG, PNG — max 10 MB</p>
          </div>
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
