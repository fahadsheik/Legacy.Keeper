"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { CheckCircle, XCircle, Clock, Shield } from "lucide-react"
import { getAdminAccessRequests, adminApproveAccessRequest, rejectAccessRequest } from "@/app/actions/nominee-access-requests"
import { toast } from "@/components/ui/use-toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

interface AccessRequest {
  id: string
  collection_name: string
  record_id: string
  request_type: string
  reason: string
  status: string
  trustee_approved: boolean
  trustee_approved_at: string
  created: string
}

export function AdminAccessRequests() {
  const [requests, setRequests] = useState<AccessRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState<AccessRequest | null>(null)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [rejectionReason, setRejectionReason] = useState("")
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    setLoading(true)
    const result = await getAdminAccessRequests()
    if (result.success) {
      setRequests(result.data)
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const handleApprove = async (requestId: string) => {
    setProcessing(true)
    const result = await adminApproveAccessRequest(requestId)
    if (result.success) {
      toast({
        title: "Access Granted",
        description: "Nominees have been notified and can now access this information.",
      })
      loadRequests()
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      })
    }
    setProcessing(false)
  }

  const handleReject = async () => {
    if (!selectedRequest || !rejectionReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for rejection.",
        variant: "destructive",
      })
      return
    }

    setProcessing(true)
    const result = await rejectAccessRequest(selectedRequest.id, rejectionReason)
    if (result.success) {
      toast({
        title: "Request Rejected",
        description: "The access request has been rejected.",
      })
      setShowRejectDialog(false)
      setSelectedRequest(null)
      setRejectionReason("")
      loadRequests()
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      })
    }
    setProcessing(false)
  }

  const getRequestTypeLabel = (type: string) => {
    switch (type) {
      case "after_death":
        return "After Death"
      case "scheduled":
        return "Scheduled Access"
      case "hospitalization":
        return "Hospitalization"
      default:
        return type
    }
  }

  const getCollectionLabel = (name: string) => {
    return name
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Access Requests Awaiting Admin Approval</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (requests.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Access Requests Awaiting Admin Approval</CardTitle>
          <CardDescription>No pending access requests</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Shield className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              No access requests are awaiting your approval.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Access Requests Awaiting Admin Approval</CardTitle>
          <CardDescription>
            Final approval required to grant nominee access
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                key={request.id}
                className="border rounded-lg p-4 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">
                        {getCollectionLabel(request.collection_name)}
                      </h4>
                      <Badge variant="outline">
                        {getRequestTypeLabel(request.request_type)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Record ID: {request.record_id}
                    </p>
                  </div>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Trustee Approved
                  </Badge>
                </div>

                {request.reason && (
                  <div className="bg-muted/50 rounded p-3">
                    <p className="text-sm">
                      <strong>Reason:</strong> {request.reason}
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div>
                    Requested: {new Date(request.created).toLocaleDateString()}
                  </div>
                  {request.trustee_approved_at && (
                    <div>
                      Trustee approved: {new Date(request.trustee_approved_at).toLocaleDateString()}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    onClick={() => handleApprove(request.id)}
                    disabled={processing}
                    className="flex-1"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approve & Notify Nominees
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedRequest(request)
                      setShowRejectDialog(true)
                    }}
                    disabled={processing}
                    className="flex-1"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Access Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rejection-reason">Reason for Rejection</Label>
              <Textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a reason for rejecting this request..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectDialog(false)
                setSelectedRequest(null)
                setRejectionReason("")
              }}
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={processing || !rejectionReason.trim()}
            >
              Reject Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
