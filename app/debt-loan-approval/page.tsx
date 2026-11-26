"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"

type EntryData = {
  id: string
  person: string
  person_email: string
  amount: number
  interest: number | null
  transaction_type: string
  start_date: string
  purpose: string | null
  approval_status: string
}

type Screen = "loading" | "review" | "processing" | "done" | "already_responded" | "invalid"

function DebtLoanApprovalContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""

  const [screen, setScreen] = useState<Screen>("loading")
  const [entry, setEntry] = useState<EntryData | null>(null)
  const [resultStatus, setResultStatus] = useState<"approved" | "rejected" | null>(null)
  const [errorMsg, setErrorMsg] = useState("")

  useEffect(() => {
    if (!token) { setScreen("invalid"); return }

    fetch(`/api/debt-loan-approval/lookup?token=${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error === "invalid_token") { setScreen("invalid"); return }
        if (data.error) { setErrorMsg(data.message ?? data.error); setScreen("invalid"); return }
        if (data.data.approval_status === "approved" || data.data.approval_status === "rejected") {
          setScreen("already_responded")
          return
        }
        setEntry(data.data)
        setScreen("review")
      })
      .catch(() => setScreen("invalid"))
  }, [token])

  const handleAction = async (action: "approve" | "reject") => {
    setScreen("processing")

    // Process approval directly via API (no login required - token-based)
    try {
      const res = await fetch("/api/debt-loan-approval/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, action }),
      })
      const data = await res.json()

      if (data.error === "already_responded") { setScreen("already_responded"); return }
      if (!data.success) { setErrorMsg(data.message ?? data.error); setScreen("invalid"); return }

      setResultStatus(data.approvalStatus)
      setScreen("done")
    } catch {
      setScreen("invalid")
    }
  }

  if (screen === "loading") {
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

        {/* REVIEW */}
        {screen === "review" && entry && (
          <>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Debt/Loan Entry Requires Your Response
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Please review the details below and approve or reject this entry.
            </p>

            <div className="w-full bg-gray-50 rounded-xl p-5 mb-6 text-left space-y-3">
              <Row label="Transaction Type" value={entry.transaction_type} />
              <Row label="Principal Amount" value={`₹${Number(entry.amount).toLocaleString("en-IN")}`} />
              <Row label="Start Date" value={format(new Date(entry.start_date), "PPP")} />
              {entry.interest != null && (
                <Row label="Interest Amount" value={`₹${Number(entry.interest).toLocaleString("en-IN")}`} />
              )}
              {entry.purpose && <Row label="Purpose" value={entry.purpose} />}
            </div>

            <div className="flex gap-4 w-full justify-center">
              <Button
                onClick={() => handleAction("reject")}
                className="bg-red-500 hover:bg-red-600 text-white px-8 rounded-md flex-1"
              >
                ✕ Reject
              </Button>
              <Button
                onClick={() => handleAction("approve")}
                className="bg-green-600 hover:bg-green-700 text-white px-8 rounded-md flex-1"
              >
                ✓ Approve
              </Button>
            </div>
          </>
        )}

        {/* PROCESSING */}
        {screen === "processing" && (
          <>
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642] mb-4" />
            <p className="text-gray-500 text-sm">Processing your response…</p>
          </>
        )}

        {/* DONE */}
        {screen === "done" && resultStatus && (
          <>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 text-3xl ${
              resultStatus === "approved" ? "bg-green-100" : "bg-red-100"
            }`}>
              {resultStatus === "approved" ? "✅" : "❌"}
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              {resultStatus === "approved" ? "Entry Approved" : "Entry Rejected"}
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Your response has been recorded. The account owner has been notified.
            </p>
            <Button
              onClick={() => router.push("/")}
              className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white px-8"
            >
              Back to Home
            </Button>
          </>
        )}

        {/* ALREADY RESPONDED */}
        {screen === "already_responded" && (
          <>
            <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-6 text-3xl">⚠️</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Already Responded</h2>
            <p className="text-gray-500 text-sm mb-6">
              This debt/loan entry has already been responded to. No further action is needed.
            </p>
            <Button onClick={() => router.push("/")} variant="outline" className="px-8">
              Back to Home
            </Button>
          </>
        )}

        {/* INVALID */}
        {screen === "invalid" && (
          <>
            <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-6 text-3xl">⚠️</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Invalid Link</h2>
            <p className="text-gray-500 text-sm mb-6">
              {errorMsg || "This link is invalid or has already been used."}
            </p>
            <Button onClick={() => router.push("/")} variant="outline" className="px-8">
              Back to Home
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center border-b border-gray-100 pb-2 last:border-0 last:pb-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-semibold text-gray-800">{value}</span>
    </div>
  )
}

export default function DebtLoanApprovalPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
      </div>
    }>
      <DebtLoanApprovalContent />
    </Suspense>
  )
}
