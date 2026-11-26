"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

interface TransactionFilterProps {
  filters: {
    paymentMode: string
    dateRange: {
      from: Date | undefined
      to: Date | undefined
    }
  }
  onFilterChange: (filters: {
    paymentMode: string
    dateRange: {
      from: Date | undefined
      to: Date | undefined
    }
  }) => void
  onClose: () => void
}

export function TransactionFilter({ filters, onFilterChange, onClose }: TransactionFilterProps) {
  const [localFilters, setLocalFilters] = useState(filters)
  const [fromDate, setFromDate] = useState<string>(
    filters.dateRange.from ? filters.dateRange.from.toISOString().split('T')[0] : ''
  )
  const [toDate, setToDate] = useState<string>(
    filters.dateRange.to ? filters.dateRange.to.toISOString().split('T')[0] : ''
  )

  const handleChange = (key: keyof typeof filters, value: any) => {
    const newFilters = { ...localFilters, [key]: value }
    setLocalFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleFromDateChange = (dateString: string) => {
    setFromDate(dateString)
    const date = dateString ? new Date(dateString + 'T00:00:00') : undefined
    handleChange("dateRange", { ...localFilters.dateRange, from: date })
  }

  const handleToDateChange = (dateString: string) => {
    setToDate(dateString)
    const date = dateString ? new Date(dateString + 'T00:00:00') : undefined
    handleChange("dateRange", { ...localFilters.dateRange, to: date })
  }

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Payment Mode</Label>
        <Select
          value={localFilters.paymentMode}
          onValueChange={(value) => handleChange("paymentMode", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select payment mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="cash">Cash</SelectItem>
            <SelectItem value="card">Card</SelectItem>
            <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
            <SelectItem value="upi">UPI</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Date Range</Label>
        <div className="grid gap-2">
          <div>
            <Label htmlFor="from-date" className="text-xs text-muted-foreground">From</Label>
            <Input
              id="from-date"
              type="date"
              value={fromDate}
              onChange={(e) => handleFromDateChange(e.target.value)}
              max={toDate || undefined}
            />
          </div>
          <div>
            <Label htmlFor="to-date" className="text-xs text-muted-foreground">To</Label>
            <Input
              id="to-date"
              type="date"
              value={toDate}
              onChange={(e) => handleToDateChange(e.target.value)}
              min={fromDate || undefined}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={onClose}>Apply Filters</Button>
      </div>
    </div>
  )
}
