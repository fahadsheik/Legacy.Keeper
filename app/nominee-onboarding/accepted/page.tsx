"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { TopBar } from "@/components/dashboard/top-bar"
import { SuccessModalProvider } from "@/components/providers/success-modal-provider"
import { RoleProvider, useRole, type CurrentRole } from "@/components/dashboard/role-context"
import { Shield, Lock, UserCircle2, FileText, X } from "lucide-react"
import { getNomineeViewDataByToken } from "@/app/actions/nominee-view"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  Receipt, CreditCard, FileText as FileTextIcon, Shield as ShieldIcon,
  FileArchive, Users, Smartphone, ScrollText, Briefcase, LayoutDashboard,
} from "lucide-react"

const ALL_CATEGORY_LINKS = [
  { title: "Transactions",                       icon: Receipt,       group: "Finance" },
  { title: "Debts and Loans",                    icon: CreditCard,    group: "Finance" },
  { title: "Deposits and Investments",           icon: CreditCard,    group: "Finance" },
  { title: "Insurance",                          icon: ShieldIcon,    group: "Family" },
  { title: "Documents Store",                    icon: FileTextIcon,  group: "Family" },
  { title: "Health Records",                     icon: FileArchive,   group: "Family" },
  { title: "Family Vaults",                      icon: Users,         group: "Family" },
  { title: "Digital Accounts and Subscriptions", icon: Smartphone,    group: "Family" },
  { title: "Will and Successions",               icon: ScrollText,    group: "Financial Planning" },
  { title: "Business Plans",                     icon: Briefcase,     group: "Financial Planning" },
]
const GROUPS = ["Finance", "Family", "Financial Planning"]

// ── Generic data table ────────────────────────────────────────────────────────
function DataTable({ records, category }: { records: any[]; category?: string }) {
  if (records.length === 0)
    return <p className="text-sm text-gray-400 py-8 text-center">No records found.</p>

  // Define specific columns for Transactions
  const transactionColumns = ["date", "description", "amount", "payment_mode", "transaction_type"]
  
  const skip = new Set(["id", "collectionId", "collectionName", "user_id", "created", "updated", "expand", "attachment_url"])
  
  // Use specific columns for Transactions, otherwise use all keys
  const keys = category === "Transactions" 
    ? transactionColumns.filter(col => records[0].hasOwnProperty(col))
    : Object.keys(records[0]).filter(k => !skip.has(k))
    
  const fmt = (v: any) => {
    if (v === null || v === undefined || v === "") return "—"
    if (typeof v === "boolean") return v ? "Yes" : "No"
    if (typeof v === "string" && v.match(/^\d{4}-\d{2}-\d{2}/)) return new Date(v).toLocaleDateString()
    if (Array.isArray(v)) return v.join(", ")
    if (typeof v === "object") return JSON.stringify(v)
    return String(v)
  }
  const label = (k: string) => k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())

  // Check if any record has an attachment_url
  const hasAttachments = records.some(rec => rec.attachment_url && typeof rec.attachment_url === "string" && rec.attachment_url.startsWith("http"))

  return (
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
                <td key={k} className="px-4 py-3 text-gray-700">{fmt(rec[k])}</td>
              ))}
              {hasAttachments && (
                <td className="px-4 py-3">
                  {rec.attachment_url && typeof rec.attachment_url === "string" && rec.attachment_url.startsWith("http") ? (
                    <a
                      href={rec.attachment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-blue-600 hover:bg-gray-50 hover:text-blue-800 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View Doc
                    </a>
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
  )
}

// ── Sidebar with locked states ────────────────────────────────────────────────
function NomineeSidebar({
  granted,
  active,
  onSelect,
  onLockedClick,
  ownerName,
}: {
  granted: string[]
  active: string | null
  onSelect: (cat: string | null) => void
  onLockedClick: (cat: string) => void
  ownerName: string
}) {
  return (
    <aside className="hidden w-64 flex-col border-r bg-white md:flex fixed inset-y-0 left-0 z-30 top-16">
      <div className="flex h-14 items-center border-b px-4">
        <div className="flex items-center font-semibold text-sm text-gray-700 gap-2">
          <LayoutDashboard className="h-5 w-5" />
          {ownerName}'s Data
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 scrollbar-hide">
        {/* Dashboard home link */}
        <ul className="space-y-1 mb-4">
          <li>
            <button
              onClick={() => onSelect(null)}
              className={cn(
                "flex items-center w-full rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active === null
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard
            </button>
          </li>
        </ul>
        {GROUPS.map(group => (
          <div key={group} className="mt-5 first:mt-0">
            <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">{group}</h3>
            <ul className="space-y-1">
              {ALL_CATEGORY_LINKS.filter(l => l.group === group).map(link => {
                const allowed = granted.includes(link.title)
                const isActive = active === link.title
                return (
                  <li key={link.title}>
                    {allowed ? (
                      <button
                        onClick={() => onSelect(link.title)}
                        className={cn(
                          "flex items-center w-full rounded-md px-3 py-2 text-sm font-medium transition-colors text-left",
                          isActive
                            ? "bg-gray-100 text-gray-900"
                            : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                        )}
                      >
                        <link.icon className="mr-2 h-4 w-4 shrink-0" />
                        <span className="flex-1 truncate">{link.title}</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => onLockedClick(link.title)}
                        className="flex items-center w-full rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-50 hover:text-gray-400 transition-colors text-left"
                      >
                        <link.icon className="mr-2 h-4 w-4 shrink-0 opacity-30" />
                        <span className="flex-1 truncate">{link.title}</span>
                        <Lock className="h-3 w-3 text-gray-300 shrink-0 ml-1" />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  )
}

// ── Inner dashboard — seeded with nominee role ────────────────────────────────
function NomineeAcceptedInner({ result: initialResult }: { result: any }) {
  const router = useRouter()
  const [result, setResult] = useState<any>(initialResult)
  const [tab, setTab] = useState<"signup" | "request">("signup")
  const [message, setMessage] = useState("")
  const [requestSent, setRequestSent] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [lockedModal, setLockedModal] = useState<string | null>(null)
  const [requestMsg, setRequestMsg] = useState("")
  const [requesting, setRequesting] = useState(false)
  const [requestDone, setRequestDone] = useState<string | null>(null)

  // Poll for updated access_categories every 10s so sidebar unlocks after trustee approves
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token") ?? ""
    if (!token) return
    const interval = setInterval(async () => {
      const fresh = await getNomineeViewDataByToken(token)
      if (fresh.success) {
        setResult((prev: any) => {
          const prevCats = JSON.stringify(prev.accessCategories ?? [])
          const newCats = JSON.stringify(fresh.accessCategories ?? [])
          if (prevCats !== newCats) return fresh
          return prev
        })
      }
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  const ALL_CATS = ALL_CATEGORY_LINKS.map(l => l.title)
  const granted: string[] = result.accessCategories ?? []
  const locked = ALL_CATS.filter(c => !granted.includes(c))

  // Reset requestSent if all sections are now granted
  useEffect(() => {
    if (locked.length === 0 && requestSent) setRequestSent(false)
  }, [locked.length])

  return (
    <div className="flex min-h-screen flex-col">
      <div className="fixed top-0 left-0 right-0 z-40">
        <TopBar />
      </div>
      <div className="flex flex-1 pt-16">
        <NomineeSidebar
          granted={granted}
          active={activeCategory}
          onSelect={setActiveCategory}
          onLockedClick={(cat) => { setLockedModal(cat); setRequestMsg(""); setRequestDone(null) }}
          ownerName={result.ownerName}
        />
        <main className="flex-1 ml-64 overflow-y-auto bg-gray-50 p-6 h-[calc(100vh-4rem)]">
          {activeCategory ? (
            /* ── Category data view ── */
            <>
              <div className="mb-6">
                <button
                  onClick={() => setActiveCategory(null)}
                  className="text-xs text-gray-400 hover:text-gray-600 mb-2 flex items-center gap-1"
                >
                  ← Back to Dashboard
                </button>
                <h1 className="text-2xl font-bold text-gray-900">{activeCategory}</h1>
                <p className="text-sm text-gray-400 mt-1">Shared by {result.ownerName}</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <DataTable records={result.data[activeCategory] ?? []} category={activeCategory} />
              </div>
            </>
          ) : (
          <>
          {/* Welcome header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Welcome!</h1>
            <p className="text-sm text-gray-400">Check Your Dashboard</p>
          </div>

          {/* Tabs card */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden max-w-3xl">
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setTab("signup")}
                className={cn(
                  "flex items-center gap-2 px-8 py-4 text-sm font-medium border-b-2 transition-colors",
                  tab === "signup"
                    ? "border-[#0a2642] text-[#0a2642]"
                    : "border-transparent text-gray-400 hover:text-gray-600"
                )}
              >
                <UserCircle2 className="w-4 h-4" />
                Sign Up
              </button>
              <button
                onClick={() => setTab("request")}
                className={cn(
                  "flex items-center gap-2 px-8 py-4 text-sm font-medium border-b-2 transition-colors",
                  tab === "request"
                    ? "border-[#0a2642] text-[#0a2642]"
                    : "border-transparent text-gray-400 hover:text-gray-600"
                )}
              >
                <FileText className="w-4 h-4" />
                Request For Approval
              </button>
            </div>

            <div className="p-8">
              {/* SIGN UP */}
              {tab === "signup" && (
                <div className="flex items-center gap-10">
                  <div className="flex-shrink-0 w-44 h-36 bg-blue-50 rounded-xl flex items-center justify-center">
                    <svg viewBox="0 0 160 130" className="w-32 h-24" fill="none">
                      <rect x="30" y="20" width="100" height="75" rx="6" fill="#dbeafe" stroke="#93c5fd" strokeWidth="2"/>
                      <rect x="42" y="32" width="35" height="5" rx="2" fill="#93c5fd"/>
                      <rect x="42" y="42" width="55" height="4" rx="2" fill="#bfdbfe"/>
                      <rect x="42" y="51" width="45" height="4" rx="2" fill="#bfdbfe"/>
                      <rect x="85" y="62" width="30" height="14" rx="3" fill="#3b82f6"/>
                      <circle cx="75" cy="95" r="14" fill="#bfdbfe"/>
                      <rect x="68" y="109" width="14" height="16" rx="2" fill="#93c5fd"/>
                      <ellipse cx="75" cy="126" rx="12" ry="4" fill="#dbeafe"/>
                      <circle cx="110" cy="85" r="8" fill="#6ee7b7"/>
                      <path d="M106 85 l3 3 5-5" stroke="#065f46" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-3">Sign up for your own account</h2>
                    <p className="text-gray-500 text-sm leading-relaxed mb-6 max-w-sm">
                      Create your Legacy Keeper account to manage your own legacy, access your nominee
                      dashboard, and keep your important information secure.
                    </p>
                    <Button
                      onClick={() => {
                        const token = new URLSearchParams(window.location.search).get("token") ?? ""
                        router.push(`/signup?name=${encodeURIComponent(result.nomineeName || "")}&email=${encodeURIComponent(result.nomineeEmail || "")}&role=nominee&token=${token}`)
                      }}
                      className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white px-8"
                    >
                      Sign Up
                    </Button>
                  </div>
                </div>
              )}

              {/* REQUEST FOR APPROVAL */}
              {tab === "request" && (
                <div className="flex items-center gap-10">
                  <div className="flex-shrink-0 w-44 h-36 bg-blue-50 rounded-xl flex items-center justify-center">
                    <svg viewBox="0 0 160 130" className="w-32 h-24" fill="none">
                      <rect x="35" y="15" width="90" height="75" rx="6" fill="#dbeafe" stroke="#93c5fd" strokeWidth="2"/>
                      <rect x="48" y="28" width="30" height="4" rx="2" fill="#93c5fd"/>
                      <rect x="48" y="37" width="50" height="3" rx="2" fill="#bfdbfe"/>
                      <rect x="48" y="45" width="40" height="3" rx="2" fill="#bfdbfe"/>
                      <rect x="65" y="55" width="22" height="22" rx="4" fill="#ef4444" opacity="0.8"/>
                      <path d="M72 66 l3 3 6-6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                      <circle cx="55" cy="100" r="16" fill="#bfdbfe"/>
                      <rect x="47" y="116" width="16" height="10" rx="2" fill="#93c5fd"/>
                      <rect x="80" y="95" width="40" height="5" rx="2" fill="#e5e7eb"/>
                      <rect x="80" y="105" width="30" height="5" rx="2" fill="#e5e7eb"/>
                    </svg>
                  </div>
                  <div className="flex-1 max-w-sm">
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Permission Required for Access</h2>
                    <p className="text-gray-500 text-sm mb-4">
                      You don't have access to{" "}
                      <span className="font-semibold text-gray-800">
                        {locked.length > 0 ? locked.join(", ") : "additional sections"}
                      </span>
                      {" "}— send a request for access.
                    </p>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Message (Optional)</label>
                    <Textarea
                      placeholder="Explain why you need access to these sections..."
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      className="mb-4 resize-none text-sm min-h-[90px]"
                    />
                    {requestSent ? (
                      <div className="flex items-center gap-2 text-green-600 text-sm font-medium py-2">
                        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Request sent successfully to your trustee.
                      </div>
                    ) : (
                      <Button
                        onClick={async () => {
                          const token = new URLSearchParams(window.location.search).get("token") ?? ""
                          if (!token) return
                          const sectionsToRequest = locked.length > 0 ? locked : []
                          if (sectionsToRequest.length === 0) return
                          try {
                            const res = await fetch("/api/request-access", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ token, requestedSections: sectionsToRequest, message }),
                            })
                            if (res.ok) setRequestSent(true)
                          } catch {}
                        }}
                        className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white px-8"
                      >
                        Request Access
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
          </>
          )}
        </main>
      </div>

      {/* ── Locked section request modal ── */}
      {lockedModal && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center"
          style={{ backdropFilter: "blur(4px)", backgroundColor: "rgba(0,0,0,0.25)" }}
          onClick={() => setLockedModal(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md px-8 py-8 flex flex-col gap-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Request for Approval</h2>
                <p className="text-sm text-gray-500 mt-1">
                  of <span className="font-semibold text-gray-800">{lockedModal}</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Send a request to your trustee to grant you access to this section.
                </p>
              </div>
              <button onClick={() => setLockedModal(null)} className="text-gray-400 hover:text-gray-600 ml-4">
                <X className="h-5 w-5" />
              </button>
            </div>

            {requestDone === lockedModal ? (
              <div className="flex items-center gap-2 text-green-600 text-sm font-medium py-2">
                <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Request sent to your trustee successfully.
              </div>
            ) : (
              <>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Message (Optional)</label>
                  <Textarea
                    placeholder={`Explain why you need access to ${lockedModal}...`}
                    value={requestMsg}
                    onChange={e => setRequestMsg(e.target.value)}
                    className="resize-none text-sm min-h-[90px]"
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <Button variant="outline" onClick={() => setLockedModal(null)} disabled={requesting}>
                    Cancel
                  </Button>
                  <Button
                    disabled={requesting}
                    className="bg-[#0a2642] hover:bg-[#0a2642]/90 text-white"
                    onClick={async () => {
                      setRequesting(true)
                      const token = new URLSearchParams(window.location.search).get("token") ?? ""
                      try {
                        const res = await fetch("/api/request-access", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ token, section: lockedModal, message: requestMsg }),
                        })
                        if (res.ok) {
                          setRequestDone(lockedModal)
                        } else {
                          const err = await res.json().catch(() => ({}))
                          alert(err?.error || "Failed to send request. Please try again.")
                        }
                      } catch {
                        alert("Failed to send request. Please try again.")
                      }
                      setRequesting(false)
                    }}
                  >
                    {requesting ? "Sending..." : "Request Access"}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main page — loads by token, no email gate ─────────────────────────────────
function NomineeAcceptedContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) { setError("Missing token."); return }
    getNomineeViewDataByToken(token).then(res => {
      if (res.success) setResult(res)
      else setError(res.error || "Failed to load data.")
    })
  }, [token])

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <Shield className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 text-sm">{error}</p>
      </div>
    </div>
  )

  if (!result) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
    </div>
  )

  return (
    <RoleProvider initialRole={{
      id: "nominee-token",
      name: "nominee",
      relatedUser: { id: result.ownerId ?? "", name: result.ownerName, email: null },
      accessCategories: result.accessCategories ?? [],
      user: { email: result.nomineeEmail ?? null, name: result.nomineeName },
    }}>
      <SuccessModalProvider>
        <NomineeAcceptedInner result={result} />
      </SuccessModalProvider>
    </RoleProvider>
  )
}

export default function NomineeAccepted() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0a2642]" />
      </div>
    }>
      <NomineeAcceptedContent />
    </Suspense>
  )
}
