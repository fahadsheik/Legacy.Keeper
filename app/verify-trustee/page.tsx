"use client"

import { Suspense } from "react"
import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"

function VerifyTrusteeRedirect() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  useEffect(() => {
    if (token) {
      router.replace(`/trustee-onboarding?token=${token}`)
    } else {
      router.replace("/trustee-onboarding")
    }
  }, [token, router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
    </div>
  )
}

export default function VerifyTrusteePage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
      </div>
    }>
      <VerifyTrusteeRedirect />
    </Suspense>
  )
}
