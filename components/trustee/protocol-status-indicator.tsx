"use client"

import { CheckCircle2, Circle, Clock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface ProtocolStatusIndicatorProps {
  protocolStatus: string
}

const PROTOCOL_STEPS: { status: string; label: string }[] = [
  { status: "reported", label: "Report Submitted — Pending Approval" },
  { status: "verified", label: "Approved by Admin" },
  { status: "released", label: "Legacy Released to Nominees" },
]

const STATUS_ORDER = PROTOCOL_STEPS.map((s) => s.status)

function getStatusBadgeVariant(
  status: string,
): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "released":
      return "default"
    case "verified":
      return "default"
    case "certificate_uploaded":
      return "secondary"
    case "confirmed":
      return "secondary"
    case "acknowledged":
      return "outline"
    case "reported":
      return "outline"
    default:
      return "outline"
  }
}

function getStatusLabel(status: string): string {
  const step = PROTOCOL_STEPS.find((s) => s.status === status)
  return step?.label ?? status
}

export function ProtocolStatusIndicator({
  protocolStatus,
}: ProtocolStatusIndicatorProps) {
  // Return null if status is "none" or empty
  if (!protocolStatus || protocolStatus === "none") {
    return null
  }

  const currentIndex = STATUS_ORDER.indexOf(protocolStatus)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground">
          Protocol Status:
        </span>
        <Badge
          variant={getStatusBadgeVariant(protocolStatus)}
          className={cn(
            protocolStatus === "released" &&
              "bg-green-600 text-white hover:bg-green-600/80 border-transparent",
            protocolStatus === "verified" &&
              "bg-blue-600 text-white hover:bg-blue-600/80 border-transparent",
          )}
        >
          {getStatusLabel(protocolStatus)}
        </Badge>
      </div>

      {/* Timeline */}
      <ol className="relative space-y-3 border-l border-muted pl-6">
        {PROTOCOL_STEPS.map((step, index) => {
          const isCompleted = currentIndex >= index
          const isCurrent = currentIndex === index
          const isFuture = currentIndex < index

          return (
            <li key={step.status} className="relative">
              {/* Step icon positioned on the border line */}
              <span
                className={cn(
                  "absolute -left-[1.65rem] flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-background",
                  isCompleted && !isCurrent && "text-green-600",
                  isCurrent && "text-primary",
                  isFuture && "text-muted-foreground",
                )}
              >
                {isCompleted && !isCurrent ? (
                  <CheckCircle2 className="h-5 w-5 fill-green-600 text-white" />
                ) : isCurrent ? (
                  <Clock className="h-5 w-5 text-primary" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground/40" />
                )}
              </span>

              <span
                className={cn(
                  "text-sm",
                  isCompleted && !isCurrent && "text-foreground font-medium",
                  isCurrent && "text-primary font-semibold",
                  isFuture && "text-muted-foreground",
                )}
              >
                {step.label}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
