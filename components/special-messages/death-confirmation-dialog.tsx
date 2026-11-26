"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle } from "lucide-react"
import { confirmDeathAndDeliverMessages } from "@/app/actions/special-messages"
import { toast } from "@/components/ui/use-toast"

interface DeathConfirmationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  userName: string
  pendingMessagesCount: number
  onSuccess?: () => void
}

export function DeathConfirmationDialog({
  open,
  onOpenChange,
  userId,
  userName,
  pendingMessagesCount,
  onSuccess,
}: DeathConfirmationDialogProps) {
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    if (!reason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for confirmation",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    const result = await confirmDeathAndDeliverMessages(userId, reason)

    setLoading(false)

    if (result.success) {
      toast({
        title: "Messages Delivered",
        description: result.message,
      })
      setReason("")
      onOpenChange(false)
      onSuccess?.()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to deliver messages",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm Death & Deliver Messages</DialogTitle>
          <DialogDescription>
            This action will deliver {pendingMessagesCount} special message(s) to the designated
            recipients of {userName}.
          </DialogDescription>
        </DialogHeader>

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            This action cannot be undone. Messages will be immediately sent to all recipients.
          </AlertDescription>
        </Alert>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Confirmation</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please provide details about the death confirmation (e.g., death certificate received, family notification, etc.)"
              rows={4}
              required
            />
            <p className="text-xs text-muted-foreground">
              This information will be logged for audit purposes.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={loading || !reason.trim()}
          >
            {loading ? "Delivering..." : "Confirm & Deliver Messages"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
