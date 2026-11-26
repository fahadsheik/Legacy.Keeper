"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { FileText } from "lucide-react"
import type { DepositInvestment } from "@/lib/pocketbase/types"
import { format } from "date-fns"
import { FileViewerModal } from "@/components/file-viewer-modal"

interface DepositInvestmentDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  depositInvestment: DepositInvestment
}

export function DepositInvestmentDetailsModal({
  isOpen,
  onClose,
  depositInvestment,
}: DepositInvestmentDetailsModalProps) {
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A"
    try { return format(new Date(dateString), "PPP") } catch { return "Invalid date" }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Investment or Deposit Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold">{depositInvestment.name}</h3>
              <p className="text-muted-foreground">{depositInvestment.investment_type}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Amount</p>
                <p className="text-lg font-semibold">
                  ₹{Number(depositInvestment.amount).toLocaleString("en-IN")}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Investment Date</p>
                <p>{formatDate(depositInvestment.date)}</p>
              </div>
            </div>

            {depositInvestment.paid_to && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Paid To</p>
                <p>{depositInvestment.paid_to}</p>
              </div>
            )}

            {depositInvestment.description && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Description</p>
                <p className="whitespace-pre-wrap">{depositInvestment.description}</p>
              </div>
            )}

            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Attachment</p>
              {depositInvestment.attachment_url ? (
                <div className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Attachment</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-blue-600"
                    onClick={() => setViewerUrl(depositInvestment.attachment_url!)}
                  >
                    View
                  </Button>
                </div>
              ) : (
                <p className="rounded-md bg-gray-50 p-3 text-sm text-gray-400">No attachment</p>
              )}
            </div>

            <div className="pt-4 flex justify-end">
              <Button onClick={onClose}>Close</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {viewerUrl && (
        <FileViewerModal url={viewerUrl} title="Attachment" onClose={() => setViewerUrl(null)} />
      )}
    </>
  )
}
