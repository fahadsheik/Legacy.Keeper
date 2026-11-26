import { Suspense } from "react"
import { RemindersHeader } from "@/components/reminders/reminders-header"
import { RemindersClient } from "@/components/reminders/reminders-client"
import { getReminders } from "@/app/actions/reminders"

export const dynamic = 'force-dynamic'

export default async function RemindersPage() {
  // Fetch reminders on the server for better performance
  const { reminders, error } = await getReminders()
  
  return (
    <div className="flex flex-col gap-6">
      <RemindersHeader />
      <Suspense fallback={<div>Loading reminders...</div>}>
        <RemindersClient 
          initialReminders={reminders || []} 
          initialError={error || null}
        />
      </Suspense>
    </div>
  )
}
