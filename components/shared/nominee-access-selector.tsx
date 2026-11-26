"use client"

import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Input } from "@/components/ui/input"
import { Calendar, Info } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface NomineeAccessSelectorProps {
  value?: string
  accessDate?: string
  onChange?: (access: string, date?: string) => void
  disabled?: boolean
}

export function NomineeAccessSelector({
  value = "immediate",
  accessDate,
  onChange,
  disabled = false,
}: NomineeAccessSelectorProps) {
  const handleAccessChange = (newAccess: string) => {
    onChange?.(newAccess, newAccess === "scheduled" ? accessDate : undefined)
  }

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(value, e.target.value)
  }

  return (
    <div className="space-y-4">
      <Label className="text-sm font-medium">Nominee Access Timing</Label>
      
      {(value === "after_death" || value === "scheduled") && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Restricted access requires trustee approval, then admin approval before nominees are informed.
            {!value && " If no trustee is assigned, admin will act as trustee."}
          </AlertDescription>
        </Alert>
      )}
      
      <RadioGroup
        value={value}
        onValueChange={handleAccessChange}
        disabled={disabled}
        className="space-y-3"
      >
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="immediate" id="immediate" />
          <Label htmlFor="immediate" className="font-normal cursor-pointer">
            Inform nominees immediately (default)
          </Label>
        </div>
        
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="after_death" id="after_death" />
          <Label htmlFor="after_death" className="font-normal cursor-pointer">
            Inform nominees only after death (requires trustee & admin approval)
          </Label>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="scheduled" id="scheduled" />
            <Label htmlFor="scheduled" className="font-normal cursor-pointer">
              Schedule for a specific date (requires trustee & admin approval)
            </Label>
          </div>
          
          {value === "scheduled" && (
            <div className="ml-6 flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Input
                type="date"
                value={accessDate || ""}
                onChange={handleDateChange}
                disabled={disabled}
                className="max-w-xs"
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
          )}
        </div>
      </RadioGroup>
      
      <input type="hidden" name="nominee_access" value={value} />
      {value === "scheduled" && accessDate && (
        <input type="hidden" name="access_date" value={accessDate} />
      )}
    </div>
  )
}
