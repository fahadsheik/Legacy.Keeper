"use client"

/**
 * NomineeAccessField
 *
 * Reusable field for all entry forms. Lets the user choose when nominees
 * can see this record:
 *   - "immediate"   → visible to nominees right now (default)
 *   - "after_death" → visible only after the legacy protocol is activated
 *   - "after_date"  → visible after a specific date the user sets
 *
 * Usage:
 *   <NomineeAccessField
 *     value={nomineeAccess}
 *     dateValue={accessDate}
 *     onChange={setNomineeAccess}
 *     onDateChange={setAccessDate}
 *   />
 */

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Eye, Clock, Calendar } from "lucide-react"
import { cn } from "@/lib/utils"

export type NomineeAccessValue = "immediate" | "after_death" | "after_date"

interface NomineeAccessFieldProps {
  value: NomineeAccessValue
  dateValue?: string
  onChange: (v: NomineeAccessValue) => void
  onDateChange?: (v: string) => void
  className?: string
}

const OPTIONS: { value: NomineeAccessValue; label: string; desc: string; icon: React.ReactNode; color: string }[] = [
  {
    value: "immediate",
    label: "Immediate",
    desc: "Nominees can see this now",
    icon: <Eye className="h-4 w-4" />,
    color: "border-green-400 bg-green-50 text-green-700",
  },
  {
    value: "after_death",
    label: "After Death / Incapacitation",
    desc: "Released only when legacy protocol is activated",
    icon: <Clock className="h-4 w-4" />,
    color: "border-amber-400 bg-amber-50 text-amber-700",
  },
  {
    value: "after_date",
    label: "After a Set Date",
    desc: "Released on or after the date you choose",
    icon: <Calendar className="h-4 w-4" />,
    color: "border-blue-400 bg-blue-50 text-blue-700",
  },
]

export function NomineeAccessField({
  value,
  dateValue,
  onChange,
  onDateChange,
  className,
}: NomineeAccessFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-sm font-medium">
        Nominee Access
        <span className="ml-1.5 text-xs font-normal text-muted-foreground">(when can nominees see this?)</span>
      </Label>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex items-start gap-2 rounded-lg border-2 px-3 py-2.5 text-left text-sm transition-all",
              value === opt.value
                ? opt.color + " border-opacity-100"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"
            )}
          >
            <span className="mt-0.5 shrink-0">{opt.icon}</span>
            <div>
              <p className="font-medium leading-tight">{opt.label}</p>
              <p className="text-xs opacity-75 mt-0.5 leading-tight">{opt.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {value === "after_date" && (
        <div className="space-y-1 pt-1">
          <Label htmlFor="access_date" className="text-xs text-muted-foreground">
            Release Date
          </Label>
          <Input
            id="access_date"
            type="date"
            value={dateValue ?? ""}
            onChange={(e) => onDateChange?.(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
            className="max-w-xs"
          />
        </div>
      )}
    </div>
  )
}
