"use client"

import { useState } from "react"
import { RemindersTable } from "@/components/reminders/reminders-table"
import { EmptyState } from "@/components/reminders/empty-state"

interface RemindersClientProps {
  initialReminders: any[]
  initialError?: string | null
}

export function RemindersClient({ initialReminders, initialError }: RemindersClientProps) {
  const [reminders, setReminders] = useState<any[]>(initialReminders)
  const [error, setError] = useState<string | null>(initialError || null)

  if (error) {
    return <div className="p-4 text-red-500">Error loading reminders: {error}</div>
  }

  if (!reminders || reminders.length === 0) {
    return <EmptyState />
  }

  return <RemindersTable initialReminders={reminders} />
} 