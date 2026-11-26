"use client"

import { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LeftPanel } from "@/components/nominee-onboarding/left-panel"

const TOTAL_STEPS = 3

function NomineePrivacyContent() {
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
                style={{ background: i <= 1 ? "#0a2642" : "#e5e7eb" }} />
            ))}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Privacy Expectation</h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            You will have access to the user's personal and public information, which must be kept private and
            handled responsibly.
          </p>

          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Requesting Access</h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-12">
            If needed, you can request access to specific sections of the user's information. Approval will depend
            on the level of access defined by the user, trustee, or, in some cases, the app owner.
          </p>

          <div className="flex justify-end">
            <Button
              onClick={() => router.push(`/nominee-onboarding/confirm?token=${token}`)}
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

export default function NomineePrivacy() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" /></div>}>
      <NomineePrivacyContent />
    </Suspense>
  )
}
