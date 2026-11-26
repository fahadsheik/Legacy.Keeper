"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { getNomineeDetails } from "@/app/actions/nominee-onboarding"
import { LeftPanel } from "@/components/nominee-onboarding/left-panel"

function NomineeWelcomeContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [details, setDetails] = useState<{
    id: string; name: string; inviterName: string; inviterProfileUrl?: string | null
  } | null>(null)

  useEffect(() => {
    async function load() {
      if (!token) { setError("Missing invitation token."); setLoading(false); return }
      const result = await getNomineeDetails(token)
      if (result.success && result.data) {
        setDetails(result.data as any)
      } else {
        setError(result.error || "Invalid or expired invitation.")
      }
      setLoading(false)
    }
    load()
  }, [token])

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
    </div>
  )

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Left panel */}
      <LeftPanel />

      {/* Right panel */}
      <div className="flex-1 bg-white flex items-center justify-center p-4 sm:p-8 md:p-12">
        <div className="w-full max-w-lg">
          {error ? (
            <div className="text-center">
              <div className="text-5xl mb-4">⚠️</div>
              <p className="text-gray-600 text-sm">{error}</p>
            </div>
          ) : details ? (
            <>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 leading-snug">
                Hello <span className="text-green-600">{details.name}</span>, Welcome to Legacy Keeper!
              </h2>
              <p className="text-gray-500 text-sm mb-6">
                You have been nominated as a <span className="font-semibold text-gray-800">Nominee</span> by one of the users
              </p>

              {/* Inviter card */}
              <div className="flex items-center gap-3 bg-gray-100 rounded-lg px-4 py-3 mb-8 w-full sm:w-fit">
                {details.inviterProfileUrl ? (
                  <Image src={details.inviterProfileUrl} alt={details.inviterName} width={40} height={40} className="rounded-full object-cover w-10 h-10" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center font-bold text-sm flex-shrink-0">
                    {details.inviterName.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="font-medium text-gray-800 text-sm">{details.inviterName}</span>
              </div>

              <Button
                onClick={() => router.push(`/nominee-onboarding/status?token=${token}`)}
                className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white px-8 py-2.5 rounded-md font-medium w-full sm:w-auto h-11"
              >
                Continue to Know Responsibilities
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default function NomineeOnboarding() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" /></div>}>
      <NomineeWelcomeContent />
    </Suspense>
  )
}
