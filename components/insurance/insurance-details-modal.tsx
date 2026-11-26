"use client"

import { useState } from "react"
import { X, Calendar, CreditCard, FileText, Shield } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import type { Insurance } from "@/lib/pocketbase/types"
import { FileViewerModal } from "@/components/file-viewer-modal"

interface InsuranceDetailsModalProps {
  insurance: Insurance
  open: boolean
  onClose: () => void
}

const inr = (v: number | null | undefined) =>
  v != null ? `₹${Number(v).toLocaleString("en-IN")}` : "N/A"

const safeDate = (v: string | null | undefined) => {
  if (!v) return "N/A"
  try { return new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) } catch { return "N/A" }
}

export function InsuranceDetailsModal({ insurance, open, onClose }: InsuranceDetailsModalProps) {
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-0 sm:rounded-lg">
          <DialogHeader className="sticky top-0 z-10 border-b bg-white px-6 py-4">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl">Insurance Details</DialogTitle>
              <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </Button>
            </div>
          </DialogHeader>

          <div className="p-6">
            {/* Summary header */}
            <div className="mb-6 rounded-lg bg-gray-50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">{insurance.name}</h3>
                  <p className="text-sm text-gray-500">{insurance.insurance_type}</p>
                </div>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
                  {insurance.coverage_period || "—"}
                </span>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Left */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-gray-500">Amount</h4>
                  <div className="flex items-center">
                    <span className="mr-2 text-lg font-semibold text-gray-400">₹</span>
                    <p className="text-lg font-medium">{inr(insurance.amount)}</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-gray-500">Insurance Type</h4>
                  <div className="flex items-center">
                    <Shield className="mr-2 h-5 w-5 text-gray-400" />
                    <p>{insurance.insurance_type || "N/A"}</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-gray-500">Date</h4>
                  <div className="flex items-center">
                    <Calendar className="mr-2 h-5 w-5 text-gray-400" />
                    <p>{safeDate(insurance.date)}</p>
                  </div>
                </div>

                {insurance.coverage_period && (
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium text-gray-500">Coverage Period</h4>
                    <div className="flex items-center">
                      <CreditCard className="mr-2 h-5 w-5 text-gray-400" />
                      <p>{insurance.coverage_period}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-gray-500">Description</h4>
                  <p className="rounded-md bg-gray-50 p-3 text-sm">
                    {insurance.description || "No description provided"}
                  </p>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-gray-500">Attachment</h4>
                  {insurance.attachment_url ? (
                    <div className="flex items-center justify-between rounded-md border p-3">
                      <div className="flex items-center">
                        <FileText className="mr-2 h-5 w-5 text-blue-500" />
                        <span className="text-sm">Attachment</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-blue-600"
                        onClick={() => setViewerUrl(insurance.attachment_url!)}
                      >
                        View
                      </Button>
                    </div>
                  ) : (
                    <p className="rounded-md bg-gray-50 p-3 text-sm text-gray-400">No attachment</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {viewerUrl && (
        <FileViewerModal url={viewerUrl} title="Insurance Document" onClose={() => setViewerUrl(null)} />
      )}
    </>
  )
}
