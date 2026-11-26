"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { confirmIncident } from "@/app/actions/legacy-protocol"

interface ConfirmIncidentFormProps {
  protocolId: string
  trusteeUserId: string
  protocolStatus: string
  onSuccess?: () => void
}

type IncidentType = "death" | "incapacitated"

export function ConfirmIncidentForm({
  protocolId,
  trusteeUserId,
  protocolStatus,
  onSuccess,
}: ConfirmIncidentFormProps) {
  const [incidentType, setIncidentType] = useState<IncidentType | "">("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  // Only render when the protocol is in the "acknowledged" state
  if (protocolStatus !== "acknowledged") {
    return null
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!incidentType) {
      toast({
        title: "Incident type required",
        description: "Please select an incident type before submitting.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      const result = await confirmIncident(protocolId, incidentType, trusteeUserId)

      if (!result.success) {
        toast({
          title: "Failed to confirm incident",
          description: result.error,
          variant: "destructive",
        })
        return
      }

      toast({
        title: "Incident confirmed",
        description:
          "The incident type has been recorded. Please upload a supporting certificate.",
      })

      // Notify parent to show the certificate upload section immediately
      onSuccess?.()
    } catch (error) {
      console.error("[ConfirmIncidentForm] Unexpected error:", error)
      toast({
        title: "Something went wrong",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="rounded-lg border bg-card p-6 space-y-4">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">Confirm Incident Type</h3>
        <p className="text-sm text-muted-foreground">
          The operations team has acknowledged your report. Please confirm the nature of
          the incident so the correct verification process can be followed.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="incident-type">Incident Type</Label>
          <Select
            value={incidentType}
            onValueChange={(value) => setIncidentType(value as IncidentType)}
            disabled={isSubmitting}
          >
            <SelectTrigger id="incident-type" className="w-full">
              <SelectValue placeholder="Select incident type…" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="death">Death</SelectItem>
              <SelectItem value="incapacitated">Hospitalised / Incapacitated</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button type="submit" disabled={isSubmitting || !incidentType} className="w-full">
          {isSubmitting ? "Submitting…" : "Confirm Incident"}
        </Button>
      </form>
    </div>
  )
}
