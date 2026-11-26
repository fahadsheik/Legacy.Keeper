"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Shield, ChevronDown, ChevronUp, Lock } from "lucide-react"
import { getNomineeViewData } from "@/app/actions/nominee-view"
import { FileViewerModal } from "@/components/file-viewer-modal"

// ── Category icon map ──────────────────────────────────────────────────────────
const CATEGORY_ICONS: Record<string, string> = {
  "Transactions": "💳",
  "Debts and Loans": "🏦",
  "Deposits and Investments": "📈",
  "Documents Store": "📄",
  "Insurance": "🛡️",
  "Health Records": "🏥",
  "Family Vaults": "👨‍👩‍👧",
  "Digital Accounts and Subscriptions": "📱",
  "Will and Successions": "📜",
  "Business Plans": "💼",
}

// ── Generic table renderer ─────────────────────────────────────────────────────
function DataTable({ records, category }: { records: any[]; category?: string }) {
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)
  
  if (records.length === 0) {
    return <p className="text-sm text-gray-400 py-4 text-center">No records found.</p>
  }

  // Define specific columns for Transactions
  const transactionColumns = ["date", "description", "amount", "payment_mode", "transaction_type"]
  
  // Pick display-friendly keys (skip internal PocketBase fields)
  const skip = new Set(["id", "collectionId", "collectionName", "user_id", "created", "updated", "expand", "attachment_url"])
  
  // Use specific columns for Transactions, otherwise use all keys
  const keys = category === "Transactions" 
    ? transactionColumns.filter(col => records[0].hasOwnProperty(col))
    : Object.keys(records[0]).filter(k => !skip.has(k))

  const fmt = (v: any, key: string) => {
    if (v === null || v === undefined || v === "") return "—"
    
    if (typeof v === "boolean") return v ? "Yes" : "No"
    if (typeof v === "string" && v.match(/^\d{4}-\d{2}-\d{2}/)) return new Date(v).toLocaleDateString()
    if (Array.isArray(v)) return v.join(", ")
    if (typeof v === "object") return JSON.stringify(v)
    return String(v)
  }

  const label = (k: string) =>
    k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())

  // Check if any record has an attachment_url
  const hasAttachments = records.some(rec => rec.attachment_url && typeof rec.attachment_url === "string" && rec.attachment_url.startsWith("http"))

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-gray-100">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {keys.map(k => (
                <th key={k} className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {label(k)}
                </th>
              ))}
              {hasAttachments && (
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {records.map((rec, i) => (
              <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                {keys.map(k => (
                  <td key={k} className="px-4 py-3 text-gray-700">{fmt(rec[k], k)}</td>
                ))}
                {hasAttachments && (
                  <td className="px-4 py-3">
                    {rec.attachment_url && typeof rec.attachment_url === "string" && rec.attachment_url.startsWith("http") ? (
                      <button
                        onClick={() => setViewerUrl(rec.attachment_url)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-blue-600 hover:bg-gray-50 hover:text-blue-800 transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View Doc
                      </button>
                    ) : (
                      <span className="text-gray-400 text-sm">—</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {viewerUrl && (
        <FileViewerModal url={viewerUrl} title="Document" onClose={() => setViewerUrl(null)} />
      )}
    </>
  )
}

// ── Collapsible section ────────────────────────────────────────────────────────
function Section({ title, records }: { title: string; records: any[] }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">{CATEGORY_ICONS[title] ?? "📁"}</span>
          <span className="font-semibold text-gray-800">{title}</span>
          <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
            {records.length} record{records.length !== 1 ? "s" : ""}
          </span>
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
      </button>
      {open && (
        <div className="px-6 pb-6">
          <DataTable records={records} category={title} />
        </div>
      )}
    </div>
  )
}

// ── Email gate ─────────────────────────────────────────────────────────────────
function EmailGate({ onVerified }: { onVerified: (email: string) => void }) {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="flex items-center gap-2 mb-8">
        <Shield className="w-7 h-7 text-[#0a2642]" />
        <span className="text-[#0a2642] text-xl font-bold">Legacy Keeper</span>
      </div>
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md px-8 py-10">
        <h2 className="text-xl font-bold text-gray-900 mb-2 text-center">Verify Your Identity</h2>
        <p className="text-sm text-gray-500 text-center mb-6">
          Enter the email address this invitation was sent to in order to view the shared information.
        </p>
        <input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={e => { setEmail(e.target.value); setError("") }}
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-[#0a2642]"
        />
        {error && <p className="text-red-500 text-xs mb-3">{error}</p>}
        <Button
          onClick={() => {
            if (!email.trim()) { setError("Please enter your email."); return }
            onVerified(email.trim().toLowerCase())
          }}
          className="w-full bg-[#0a2642] hover:bg-[#0a2642]/90 text-white"
        >
          View Shared Data
        </Button>
      </div>
    </div>
  )
}

// ── Main content ───────────────────────────────────────────────────────────────
function NomineeViewContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""

  const [email, setEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<any>(null)

  const handleVerify = async (verifiedEmail: string) => {
    setLoading(true)
    setError(null)
    const res = await getNomineeViewData(token, verifiedEmail)
    if (res.success) {
      setEmail(verifiedEmail)
      setResult(res)
    } else {
      setError(res.error || "Verification failed. Please check your email and try again.")
    }
    setLoading(false)
  }

  if (!email && !loading) {
    return (
      <>
        <EmailGate onVerified={handleVerify} />
        {error && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-50 border border-red-200 text-red-700 text-sm px-6 py-3 rounded-xl shadow">
            {error}
          </div>
        )}
      </>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
      </div>
    )
  }

  if (!result) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3">
        <Shield className="w-6 h-6 text-[#0a2642]" />
        <span className="font-bold text-[#0a2642] text-lg">Legacy Keeper</span>
        <div className="flex-1" />
        <div className="text-right">
          <p className="text-sm font-semibold text-gray-800">{result.nomineeName}</p>
          <p className="text-xs text-gray-400">Viewing data shared by {result.ownerName}</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-4">
        {/* Protocol not yet released — block access */}
        {result.ownerProtocolStatus !== "released" ? (
          <div className="bg-white rounded-xl shadow-sm p-12 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
              <Lock className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800">Legacy Data Not Yet Available</h2>
            <p className="text-sm text-gray-500 max-w-md">
              The legacy protocol has not been activated for this account. Legacy data will become accessible once the protocol has been fully verified and released.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Shared Information</h1>
              <p className="text-sm text-gray-500 mt-1">
                {result.ownerName} has shared the following information with you.
              </p>
            </div>

            {result.accessCategories.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-400">
                No categories have been shared with you yet.
              </div>
            ) : (
              result.accessCategories.map((cat: string) => (
                <Section key={cat} title={cat} records={result.data[cat] ?? []} />
              ))
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function NomineeViewPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
      </div>
    }>
      <NomineeViewContent />
    </Suspense>
  )
}
