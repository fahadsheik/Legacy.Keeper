"use client"

import { Suspense, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"

function VerifyNomineeRedirect() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  useEffect(() => {
    if (token) {
      router.replace(`/nominee-onboarding?token=${token}`)
    } else {
      router.replace("/nominee-onboarding")
    }
  }, [token, router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
    </div>
  )
}

export default function VerifyNomineePage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
      </div>
    }>
      <VerifyNomineeRedirect />
    </Suspense>
  )
}
