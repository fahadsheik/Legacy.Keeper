"use client"

export const dynamic = "force-dynamic"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Shield, CheckCircle2 } from "lucide-react"
import Image from "next/image"
import { getTrusteeInvitationByToken } from "@/app/actions/trustees"

interface TrusteeDetails {
  id: string
  name: string
  email: string
  relationship: string
  inviter: { name: string; email: string; profilePhotoUrl?: string | null }
}

type Screen = "confirm" | "reject-reason" | "approved" | "rejected"

function TrusteeConfirmContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""

  const [screen, setScreen] = useState<Screen>("confirm")
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [details, setDetails] = useState<TrusteeDetails | null>(null)
  const [rejectReason, setRejectReason] = useState("")

  useEffect(() => {
    async function load() {
      if (!token) { setError("Missing invitation token."); setLoading(false); return }
      const result = await getTrusteeInvitationByToken(token)
      if (result.success && result.data) {
        setDetails({
          id: result.data.trustee.id,
          name: result.data.trustee.name,
          email: result.data.trustee.email,
          relationship: result.data.trustee.relationship,
          inviter: result.data.inviter,
        })
      } else {
        setError(result.error || "Invalid or expired invitation.")
      }
      setLoading(false)
    }
    load()
  }, [token])

  const handleApprove = async () => {
    setProcessing(true)
    try {
      const res = await fetch("/api/trustee-onboarding/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      })
      const result = await res.json()
      if (result.success) {
        setScreen("approved")
      } else {
        setError(result.error || "Failed to accept invitation.")
      }
    } catch {
      setError("An unexpected error occurred.")
    } finally {
      setProcessing(false)
    }
  }

  const handleRejectSubmit = async () => {
    setProcessing(true)
    try {
      const res = await fetch("/api/trustee-onboarding/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, reason: rejectReason }),
      })
      const result = await res.json()
      if (result.success) {
        setScreen("rejected")
      } else {
        setError(result.error || "Failed to reject invitation.")
      }
    } catch {
      setError("An unexpected error occurred.")
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-6">
        <Shield className="w-7 h-7 text-[#0a2642]" />
        <span className="text-[#0a2642] text-xl font-bold tracking-tight">Legacy Keeper</span>
      </div>

      <div className="bg-white rounded-2xl shadow-md w-full max-w-lg px-10 py-10 flex flex-col items-center text-center">

        {/* ── CONFIRM SCREEN ── */}
        {screen === "confirm" && (
          <>
            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
            {details ? (
              <>
                <h2 className="text-xl font-semibold text-gray-800 mb-6 leading-snug">
                  Are you ready to accept this request to<br />
                  be this User's <span className="text-green-600 font-bold">Trustee</span>
                </h2>

                <div className="bg-gray-100 rounded-xl p-5 flex flex-col items-center mb-8 w-36">
                  {details.inviter.profilePhotoUrl ? (
                    <Image
                      src={details.inviter.profilePhotoUrl}
                      alt={details.inviter.name}
                      width={64} height={64}
                      className="rounded-full object-cover w-16 h-16 mb-2"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center text-2xl font-bold mb-2">
                      {details.inviter.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <p className="text-sm font-medium text-gray-800">{details.inviter.name}</p>
                </div>

                <div className="flex gap-4">
                  <Button
                    onClick={() => setScreen("reject-reason")}
                    disabled={processing}
                    className="bg-red-500 hover:bg-red-600 text-white px-8 rounded-md"
                  >
                    Reject
                  </Button>
                  <Button
                    onClick={handleApprove}
                    disabled={processing}
                    className="bg-green-600 hover:bg-green-700 text-white px-8 rounded-md"
                  >
                    {processing ? "Approving..." : "Approve"}
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-gray-500 text-sm">{error ?? "Unable to load invitation details."}</p>
            )}
          </>
        )}

        {/* ── REJECT REASON SCREEN ── */}
        {screen === "reject-reason" && (
          <>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Reason for Rejection</h2>
            <p className="text-gray-500 text-sm mb-6">
              Please let us know why you're declining this trustee invitation.
            </p>
            <Textarea
              placeholder="Enter your reason here..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full mb-6 min-h-[120px] resize-none text-sm"
            />
            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
            <div className="flex gap-4 w-full justify-center">
              <Button
                variant="outline"
                onClick={() => { setScreen("confirm"); setError(null) }}
                disabled={processing}
                className="px-8"
              >
                Cancel
              </Button>
              <Button
                onClick={handleRejectSubmit}
                disabled={processing}
                className="bg-red-500 hover:bg-red-600 text-white px-8"
              >
                {processing ? "Submitting..." : "Submit"}
              </Button>
            </div>
          </>
        )}

        {/* ── APPROVED SCREEN ── */}
        {screen === "approved" && (
          <>
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-6">
              <CheckCircle2 className="w-9 h-9 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Trustee Request Successfully Approved
            </h2>
            <p className="text-gray-500 text-sm mb-8">
              You are now a trustee. The account owner has been notified.
            </p>
            <Button
              onClick={() => router.push(`/trustee-hub?token=${token}`)}
              className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white px-8"
            >
              Continue with Dashboard
            </Button>
          </>
        )}

        {/* ── REJECTED SCREEN ── */}
        {screen === "rejected" && (
          <>
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-6">
              <span className="text-3xl">✕</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Invitation Rejected
            </h2>
            <p className="text-gray-500 text-sm mb-8">
              You have declined the trustee invitation. The account owner has been notified.
            </p>
            <Button
              onClick={() => router.push("/")}
              variant="outline"
              className="px-8"
            >
              Back to Home
            </Button>
          </>
        )}

      </div>
    </div>
  )
}

export default function TrusteeConfirm() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
      </div>
    }>
      <TrusteeConfirmContent />
    </Suspense>
  )
}
