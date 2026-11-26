"use client"

export const dynamic = "force-dynamic"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { getTrusteeInvitationByToken, getTrusteeOnboardingDetailsFromSession } from "@/app/actions/trustees"
import Image from "next/image"
import { Shield } from "lucide-react"

interface TrusteeDetails {
  id: string
  name: string
  email: string
  relationship: string
  phone: string
  approval_type?: string
  profilePhotoUrl?: string
  inviter: {
    name: string
    email: string
    profilePhotoUrl?: string | null
  }
}

export default function TrusteeOnboarding() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [details, setDetails] = useState<TrusteeDetails | null>(null)

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        if (token) {
          const result = await getTrusteeInvitationByToken(token)
          if (result.success && result.data) {
            setDetails({
              id: result.data.trustee.id,
              name: result.data.trustee.name,
              email: result.data.trustee.email,
              relationship: result.data.trustee.relationship,
              phone: result.data.trustee.phone,
              approval_type: result.data.trustee.approval_type,
              inviter: result.data.inviter,
            })
          } else {
            setError(result.error || "Invalid or expired invitation link.")
          }
        } else {
          // Fallback: session-based
          const result = await getTrusteeOnboardingDetailsFromSession()
          if (result.success && result.data) {
            setDetails(result.data as TrusteeDetails)
          } else {
            setError(result.error || "Failed to load trustee details.")
          }
        }
      } catch {
        setError("An unexpected error occurred.")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [token])

  const handleContinue = () => {
    const next = token
      ? `/trustee-onboarding/instructions?token=${token}`
      : "/trustee-onboarding/instructions"
    router.push(next)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0a2642]" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="text-center max-w-md bg-white rounded-xl shadow-lg p-8">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-500 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  if (!details) return null

  const initials = details.inviter.name.charAt(0).toUpperCase()

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Left panel */}
      <div
        className="relative md:w-2/5 min-h-[260px] md:min-h-screen flex flex-col"
        style={{
          background: "linear-gradient(160deg, #0a2642 60%, #1a4a7a 100%)",
        }}
      >
        {/* Logo */}
        <div className="p-8 flex items-center gap-3 z-10">
          <Shield className="w-7 h-7 text-white" />
          <span className="text-white text-xl font-bold tracking-tight">Legacy Keeper</span>
        </div>

        {/* Globe / world map decorative overlay */}
        <div className="flex-1 flex items-center justify-center overflow-hidden relative">
          {/* Decorative globe using CSS */}
          <div className="absolute inset-0 flex items-center justify-center opacity-20">
            <div
              className="w-72 h-72 rounded-full border-2 border-blue-300"
              style={{
                background:
                  "radial-gradient(circle at 35% 40%, rgba(100,160,255,0.3) 0%, transparent 60%)",
                boxShadow: "inset 0 0 60px rgba(100,160,255,0.2)",
              }}
            />
          </div>
          {/* Grid lines for globe effect */}
          <div className="absolute inset-0 flex items-center justify-center opacity-10">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full border border-blue-200"
                style={{
                  width: `${(i + 1) * 80}px`,
                  height: `${(i + 1) * 80}px`,
                }}
              />
            ))}
          </div>
          {/* Silhouette figures placeholder */}
          <div className="relative z-10 text-blue-200 opacity-30">
            <svg viewBox="0 0 200 160" className="w-64 h-48" fill="currentColor">
              <ellipse cx="100" cy="155" rx="90" ry="10" opacity="0.3" />
              <circle cx="70" cy="60" r="18" />
              <path d="M50 90 Q70 80 90 90 L95 140 H45 Z" />
              <circle cx="130" cy="55" r="20" />
              <path d="M108 88 Q130 76 152 88 L158 140 H102 Z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 bg-white flex items-center justify-center p-8 md:p-12">
        <div className="w-full max-w-lg">
          <h2 className="text-3xl font-bold text-gray-900 mb-2 leading-snug">
            Hello{" "}
            <span className="text-green-600">{details.name}</span>
            {", "}
            <span>Welcome to Legacy Keeper!</span>
          </h2>

          <p className="text-gray-500 text-sm mb-6">
            You have been nominated as a{" "}
            <span className="font-semibold text-gray-800 underline underline-offset-2">Trustee</span>{" "}
            by one of the users
          </p>

          {/* Inviter card */}
          <div className="flex items-center gap-3 bg-gray-100 rounded-lg px-4 py-3 mb-6 w-fit">
            {details.inviter.profilePhotoUrl ? (
              <Image
                src={details.inviter.profilePhotoUrl}
                alt={details.inviter.name}
                width={40}
                height={40}
                className="rounded-full object-cover w-10 h-10"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center font-bold text-sm flex-shrink-0">
                {initials}
              </div>
            )}
            <span className="font-medium text-gray-800 text-sm">{details.inviter.name}</span>
          </div>

          <p className="text-gray-600 text-sm leading-relaxed mb-8">
            This nomination reflects the user's trust in you as a reliable and responsible individual.
            As a Trustee, your role is to assist in sharing critical information about the user with
            his/her designated nominees during emergencies, such as illness or death.
          </p>

          <Button
            onClick={handleContinue}
            className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white px-10 py-2.5 rounded-md font-medium"
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  )
}
