"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { FileUp, Paperclip, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/use-toast"
import { uploadCertificate } from "@/app/actions/legacy-protocol"

const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png"]
const ACCEPTED_EXTENSIONS = ".pdf,.jpg,.jpeg,.png"
const MAX_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

interface CertificateUploadFormProps {
  protocolId: string
  trusteeUserId: string
  protocolStatus: string
  existingFileName?: string
}

export function CertificateUploadForm({
  protocolId,
  trusteeUserId,
  protocolStatus,
  existingFileName,
}: CertificateUploadFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const router = useRouter()

  // Only render when the protocol is in "confirmed" or "certificate_uploaded" state
  if (
    protocolStatus !== "confirmed" &&
    protocolStatus !== "certificate_uploaded"
  ) {
    return null
  }

  const validateFile = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return "Invalid file type. Only PDF, JPG, JPEG, and PNG files are accepted."
    }
    if (file.size > MAX_SIZE_BYTES) {
      return "File is too large. Maximum allowed size is 10 MB."
    }
    return null
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setFileError(null)
    setSelectedFile(null)

    if (!file) return

    const error = validateFile(file)
    if (error) {
      setFileError(error)
      // Reset the input so the same file can be re-selected after fixing the issue
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }

    setSelectedFile(file)
  }

  const handleClearFile = () => {
    setSelectedFile(null)
    setFileError(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!selectedFile) {
      setFileError("Please select a file to upload.")
      return
    }

    setIsUploading(true)
    try {
      const result = await uploadCertificate(protocolId, selectedFile, trusteeUserId)

      if (!result.success) {
        toast({
          title: "Upload failed",
          description: result.error,
          variant: "destructive",
        })
        return
      }

      toast({
        title: "Certificate uploaded",
        description:
          "Your supporting certificate has been submitted. The operations team will review it shortly.",
      })

      router.refresh()
    } catch (error) {
      console.error("[CertificateUploadForm] Unexpected error:", error)
      toast({
        title: "Something went wrong",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="rounded-lg border bg-card p-6 space-y-4">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">Upload Supporting Certificate</h3>
        <p className="text-sm text-muted-foreground">
          Please upload a death certificate or medical certificate to support your
          incident report. Accepted formats: PDF, JPG, JPEG, PNG (max 10 MB).
        </p>
      </div>

      {/* Existing certificate notice */}
      {protocolStatus === "certificate_uploaded" && existingFileName && (
        <div className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300">
          <Paperclip className="h-4 w-4 shrink-0" />
          <span>
            A certificate has already been uploaded:{" "}
            <span className="font-medium">{existingFileName}</span>. You may upload a
            replacement below if needed.
          </span>
        </div>
      )}

      {protocolStatus === "certificate_uploaded" && !existingFileName && (
        <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300">
          A certificate has already been uploaded and is pending review. You may upload a
          replacement below if needed.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="certificate-file">Certificate File</Label>

          {selectedFile ? (
            /* Selected file preview */
            <div className="flex items-center justify-between rounded-md border bg-muted/40 px-4 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <Paperclip className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="truncate text-sm font-medium">{selectedFile.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0"
                onClick={handleClearFile}
                disabled={isUploading}
                aria-label="Remove selected file"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Input
              id="certificate-file"
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_EXTENSIONS}
              onChange={handleFileChange}
              disabled={isUploading}
              className="cursor-pointer"
              aria-describedby={fileError ? "file-error" : undefined}
            />
          )}

          {/* Inline validation error */}
          {fileError && (
            <p id="file-error" className="text-sm text-destructive" role="alert">
              {fileError}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isUploading || !selectedFile}
          className="w-full gap-2"
        >
          <FileUp className="h-4 w-4" />
          {isUploading ? "Uploading…" : "Upload Certificate"}
        </Button>
      </form>
    </div>
  )
}
