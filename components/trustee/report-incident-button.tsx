"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { AlertTriangle, FileUp, Paperclip, X, Send, Undo2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import {
  reportIncidentWithCertificate,
  releaseLegacyByTrustee,
  revokeIncident,
} from "@/app/actions/legacy-protocol"

const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/jpg", "image/png"]
const ACCEPTED_EXTENSIONS = ".pdf,.jpg,.jpeg,.png"
const MAX_SIZE_BYTES = 10 * 1024 * 1024

interface ReportIncidentButtonProps {
  ownerUserId: string
  trusteeId: string
  trusteeUserId: string
  protocolStatus: string
  protocolId?: string | null
}

export function ReportIncidentButton({
  ownerUserId,
  trusteeId,
  trusteeUserId,
  protocolStatus,
  protocolId,
}: ReportIncidentButtonProps) {
  const [open, setOpen] = useState(false)
  const [incidentType, setIncidentType] = useState<"death" | "incapacitated" | "">("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isReleasing, setIsReleasing] = useState(false)
  const [isRevoking, setIsRevoking] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const router = useRouter()

  const isReported = protocolStatus === "reported"
  const isVerified = protocolStatus === "verified"
  const isReleased = protocolStatus === "released"
  // "active" = submitted and pending or in-progress — button should be blurred
  const isActive = isReported || ["acknowledged", "confirmed", "certificate_uploaded"].includes(protocolStatus)
  // Revoke is only allowed while still pending admin review
  const canRevoke = isReported && !!protocolId

  const validateFile = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) return "Only PDF, JPG, JPEG, and PNG files are accepted."
    if (file.size > MAX_SIZE_BYTES) return "File exceeds the 10 MB limit."
    return null
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setFileError(null)
    setSelectedFile(null)
    if (!file) return
    const err = validateFile(file)
    if (err) {
      setFileError(err)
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

  const handleSubmit = async () => {
    if (!incidentType) {
      toast({ title: "Select incident type", description: "Please choose Demise or Hospitalised.", variant: "destructive" })
      return
    }
    if (!selectedFile) {
      setFileError("Please attach a certificate before submitting.")
      return
    }
    setIsSubmitting(true)
    try {
      const result = await reportIncidentWithCertificate(ownerUserId, trusteeId, incidentType, selectedFile)
      if (!result.success) {
        toast({ title: "Submission failed", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Incident reported", description: "Your report has been submitted for emergency approval." })
      setOpen(false)
      router.refresh()
    } catch {
      toast({ title: "Something went wrong", description: "Please try again.", variant: "destructive" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRevoke = async () => {
    if (!protocolId) return
    setIsRevoking(true)
    try {
      const result = await revokeIncident(protocolId, trusteeId)
      if (!result.success) {
        toast({ title: "Revoke failed", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Report withdrawn", description: "Your incident report has been deleted. You can submit a new one if needed." })
      router.refresh()
    } catch {
      toast({ title: "Something went wrong", description: "Please try again.", variant: "destructive" })
    } finally {
      setIsRevoking(false)
    }
  }

  const handleRelease = async () => {
    if (!protocolId) return
    setIsReleasing(true)
    try {
      const result = await releaseLegacyByTrustee(protocolId, trusteeUserId)
      if (!result.success) {
        toast({ title: "Release failed", description: result.error, variant: "destructive" })
        return
      }
      toast({ title: "Legacy released", description: "Nominees have been notified and can now access the legacy data." })
      router.refresh()
    } catch {
      toast({ title: "Something went wrong", description: "Please try again.", variant: "destructive" })
    } finally {
      setIsReleasing(false)
    }
  }

  // Already released
  if (isReleased) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
        <span className="text-base">✅</span>
        Legacy has been released to nominees.
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3">

      {/* ── Report an Incident button ── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="destructive"
            className="gap-2"
            disabled={isActive}
            style={isActive ? { opacity: 0.45, cursor: "not-allowed", pointerEvents: "none" } : undefined}
          >
            <AlertTriangle className="h-4 w-4" />
            Report an Incident
          </Button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Report an Incident
            </DialogTitle>
            <DialogDescription>
              Select the incident type and upload a supporting certificate. This will be sent to the operations team for emergency approval.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="incident-type">
                Incident Type <span className="text-destructive">*</span>
              </Label>
              <Select value={incidentType} onValueChange={(v) => setIncidentType(v as any)} disabled={isSubmitting}>
                <SelectTrigger id="incident-type">
                  <SelectValue placeholder="Select incident type…" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="death">Demise (Death)</SelectItem>
                  <SelectItem value="incapacitated">Hospitalised / Incapacitated</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cert-file">
                {incidentType === "death"
                  ? "Death Certificate"
                  : incidentType === "incapacitated"
                  ? "Medical Certificate"
                  : "Supporting Certificate"}
                <span className="text-destructive"> *</span>
              </Label>
              <p className="text-xs text-muted-foreground">PDF, JPG, JPEG or PNG — max 10 MB</p>

              {selectedFile ? (
                <div className="flex items-center justify-between rounded-md border bg-muted/40 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Paperclip className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="truncate text-sm font-medium">{selectedFile.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      ({(selectedFile.size / (1024 * 1024)).toFixed(1)} MB)
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={handleClearFile}
                    disabled={isSubmitting}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Input
                  id="cert-file"
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_EXTENSIONS}
                  onChange={handleFileChange}
                  disabled={isSubmitting}
                  className="cursor-pointer"
                />
              )}
              {fileError && (
                <p className="text-sm text-destructive" role="alert">{fileError}</p>
              )}
            </div>

            <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              <strong>Important:</strong> Only submit if you are certain the owner has passed away or is incapacitated. False reports may have legal consequences.
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleSubmit}
              disabled={isSubmitting || !incidentType || !selectedFile}
              className="gap-2"
            >
              <FileUp className="h-4 w-4" />
              {isSubmitting ? "Submitting…" : "Submit Report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Pending badge + Revoke button (only while awaiting admin approval) ── */}
      {canRevoke && (
        <>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
            Pending Emergency Approval
          </span>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                disabled={isRevoking}
              >
                <Undo2 className="h-3.5 w-3.5" />
                {isRevoking ? "Withdrawing…" : "Withdraw Report"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Withdraw Incident Report?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete your incident report and supporting certificate. The operations team will be notified. You can submit a new report afterwards if needed.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isRevoking}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleRevoke}
                  disabled={isRevoking}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Yes, Withdraw Report
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}

      {/* Pending badge without revoke (for non-revocable active states) */}
      {isActive && !canRevoke && !isVerified && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
          Pending Emergency Approval
        </span>
      )}

      {/* ── Report Incident to Nominees — shown after admin approves ── */}
      {isVerified && (
        <Button
          onClick={handleRelease}
          disabled={isReleasing}
          className="gap-2 bg-green-600 hover:bg-green-700 text-white"
        >
          <Send className="h-4 w-4" />
          {isReleasing ? "Releasing…" : "Report Incident to Nominees"}
        </Button>
      )}
    </div>
  )
}
