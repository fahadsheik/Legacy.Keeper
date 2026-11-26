"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { FileText } from "lucide-react"
import type { HealthRecord } from "@/lib/pocketbase/types"
import { format } from "date-fns"
import { FileViewerModal } from "@/components/file-viewer-modal"

interface ViewMemberModalProps {
  record: HealthRecord
  open: boolean
  onClose: () => void
}

export function ViewMemberModal({ record, open, onClose }: ViewMemberModalProps) {
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A"
    try { return format(new Date(dateString), "dd-MM-yyyy") } catch { return "Invalid Date" }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Member Details</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Member Name</h3>
                <p className="mt-1">{record.member_name}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Date of Birth</h3>
                <p className="mt-1">{record.dob ? formatDate(record.dob) : "N/A"}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Gender</h3>
                <p className="mt-1">{record.gender || "N/A"}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Blood Group</h3>
                <p className="mt-1">{record.blood_group || "N/A"}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Contact Number</h3>
              <p className="mt-1">{record.contact_number || "N/A"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Emergency Contact</h3>
              <p className="mt-1">{record.emergency_contact || "N/A"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Medical Conditions</h3>
              <p className="mt-1 whitespace-pre-wrap">{record.medical_conditions || "None"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Allergies</h3>
              <p className="mt-1 whitespace-pre-wrap">{record.allergies || "None"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Medications</h3>
              <p className="mt-1 whitespace-pre-wrap">{record.medications || "None"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Medical Records</h3>
              {record.attachment_url ? (
                <div className="mt-1 flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Attachment</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-blue-600"
                    onClick={() => setViewerUrl(record.attachment_url!)}
                  >
                    View
                  </Button>
                </div>
              ) : (
                <p className="mt-1 rounded-md bg-gray-50 p-3 text-sm text-gray-400">No attachment</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button onClick={onClose}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {viewerUrl && (
        <FileViewerModal url={viewerUrl} title="Medical Record" onClose={() => setViewerUrl(null)} />
      )}
    </>
  )
}
