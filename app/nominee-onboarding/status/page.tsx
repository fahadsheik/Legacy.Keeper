"use client"

import { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LeftPanel } from "@/components/nominee-onboarding/left-panel"

const TOTAL_STEPS = 3

function NomineeStatusContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <LeftPanel />
      <div className="flex-1 bg-white flex items-center justify-center p-4 sm:p-8 md:p-12">
        <div className="w-full max-w-lg">
          {/* Progress */}
          <div className="flex items-center gap-2 mb-10">
            {[...Array(TOTAL_STEPS)].map((_, i) => (
              <div key={i} className="h-1.5 flex-1 rounded-full"
                style={{ background: i === 0 ? "#0a2642" : "#e5e7eb" }} />
            ))}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Nomination Status</h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            You have been designated as a nominee by the user, reflecting your close familial relationship or kinship.
            This access may have been granted directly by the user, their Trustee, or the App Owner, depending on the
            user's preferences or health condition.
          </p>

          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Access Authorization</h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-12">
            You are authorized to access the user's critical information. Your level of access may be partial or
            complete, depending on the user's decision.
          </p>

          <div className="flex justify-end">
            <Button
              onClick={() => router.push(`/nominee-onboarding/privacy?token=${token}`)}
              className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white px-10 rounded-md w-full sm:w-auto h-11"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function NomineeStatus() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" /></div>}>
      <NomineeStatusContent />
    </Suspense>
  )
}
