"use client"
import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Users, Bell, Clock, CheckCircle2, XCircle } from "lucide-react"
import Image from "next/image"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ReportIncidentButton } from "@/components/trustee/report-incident-button"
import { ProtocolStatusIndicator } from "@/components/trustee/protocol-status-indicator"
import { getProtocolByTrusteeToken } from "@/app/actions/legacy-protocol"

interface Nominee {
  id: string; name: string; email: string; relationship: string
  phone: string; profile_photo_url?: string | null; status: string
}
interface TrusteeData {
  trusteeId: string; trusteeName: string; trusteeEmail: string
  approvalType: string; trusteeUserId?: string | null
  owner: { id: string; name: string; email: string }; nominees: Nominee[]
}
interface PendingRequest {
  id: string; nomineeId: string; nomineeName: string; nomineeEmail: string
  nomineeToken: string; requestedSections: string[]; message: string; createdAt: string
}
interface TrusteeNotification {
  id: string; title: string; message: string; type: string
  is_read: boolean; created: string; data: any
}

function timeAgo(d: string) {
  if (!d) return ""
  const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

function NomineeAvatar({ nominee, size = 64 }: { nominee: Nominee; size?: number }) {
  if (nominee.profile_photo_url) {
    return <Image src={nominee.profile_photo_url} alt={nominee.name} width={size} height={size} className="object-cover w-full h-full" />
  }
  return <span className="font-bold text-gray-500" style={{ fontSize: size * 0.38 }}>{nominee.name?.charAt(0).toUpperCase() || "?"}</span>
}

function NomineeCard({ nominee, badgeType, onViewDetails, footer, large = false }: {
  nominee: Nominee; badgeType: "raised"|"not-raised"|"no-access"|"access-given"
  onViewDetails?: () => void; footer?: React.ReactNode; large?: boolean
}) {
  const badge = {
    "raised":       { bg: "bg-green-100", text: "text-green-700", label: "Request Raised" },
    "not-raised":   { bg: "bg-red-100",   text: "text-red-500",   label: "Not Yet Raised" },
    "no-access":    { bg: "bg-amber-100", text: "text-amber-700", label: "User Without Access" },
    "access-given": { bg: "bg-blue-100",  text: "text-blue-700",  label: "Access Given" },
  }[badgeType]
  const avatarSize = large ? 80 : 64
  const cardWidth = large ? "w-52" : "w-44"
  return (
    <div className={`flex flex-col items-center rounded-lg border overflow-hidden ${cardWidth} bg-white`}>
      <div className={`w-full text-center py-1.5 text-xs font-semibold ${badge.bg} ${badge.text}`}>{badge.label}</div>
      <div className="mt-5 mb-3 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center" style={{ width: avatarSize, height: avatarSize }}>
        <NomineeAvatar nominee={nominee} size={avatarSize} />
      </div>
      <p className="font-semibold text-sm text-gray-800 text-center px-2">{nominee.name}</p>
      <p className="text-xs text-gray-500 mb-1">Nominee</p>
      {onViewDetails && <button className="text-xs text-blue-600 underline mb-1" onClick={onViewDetails}>View Nominee Details</button>}
      {footer && <div className="mb-3 w-full px-3">{footer}</div>}
      {!onViewDetails && !footer && <div className="mb-4" />}
    </div>
  )
}

export default function TrusteeHubContent({ data }: { data: TrusteeData }) {
  const [nominees, setNominees] = useState<Nominee[]>(data.nominees)
  const [activeTab, setActiveTab] = useState<"signup"|"approval"|"notifications">("approval")
  const [notifSubTab, setNotifSubTab] = useState<"new"|"all">("new")
  const [selectedNominee, setSelectedNominee] = useState<Nominee | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState<"approve"|"reject"|null>(null)
  const [individualLoading, setIndividualLoading] = useState<string | null>(null)
  const [individualDone, setIndividualDone] = useState<Record<string, "approved"|"rejected">>({})
  const [givingAccess, setGivingAccess] = useState<string | null>(null)
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([])
  const [requestActionLoading, setRequestActionLoading] = useState<string | null>(null)
  const [requestActionDone, setRequestActionDone] = useState<Record<string, "approved"|"rejected">>({})
  const [notifications, setNotifications] = useState<TrusteeNotification[]>([])
  const [notifLoading, setNotifLoading] = useState(false)

  // Legacy protocol state
  const [protocolStatus, setProtocolStatus] = useState<string>("none")
  const [protocolId, setProtocolId] = useState<string | null>(null)

  // Fetch protocol data on mount using the invitation token from the URL
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token") ?? ""
    if (!token) return
    getProtocolByTrusteeToken(token).then(res => {
      if (res.success && res.protocol) {
        setProtocolStatus(res.protocol.protocol_status ?? "none")
        setProtocolId(res.protocol.id)
      }
    })
  }, [])

  const fetchPendingRequests = useCallback(async () => {
    const params = new URLSearchParams()
    if (data.trusteeUserId) params.set("trusteeUserId", data.trusteeUserId)
    if (data.owner?.id) params.set("ownerId", data.owner.id)
    if (data.trusteeEmail) params.set("trusteeEmail", data.trusteeEmail)
    try {
      const res = await fetch(`/api/trustee-pending-requests?${params.toString()}`)
      const json = await res.json()
      if (json.requests) setPendingRequests(json.requests)
    } catch {}
  }, [data.trusteeUserId, data.owner?.id, data.trusteeEmail])

  const fetchNotifications = useCallback(async () => {
    const params = new URLSearchParams()
    if (data.trusteeUserId) params.set("trusteeUserId", data.trusteeUserId)
    if (data.owner?.id) params.set("ownerId", data.owner.id)
    if (data.trusteeEmail) params.set("trusteeEmail", data.trusteeEmail)
    setNotifLoading(true)
    try {
      const res = await fetch(`/api/trustee-notifications?${params.toString()}`)
      const json = await res.json()
      if (json.notifications) setNotifications(json.notifications)
    } catch {}
    setNotifLoading(false)
  }, [data.trusteeUserId, data.owner?.id, data.trusteeEmail])

  useEffect(() => { fetchPendingRequests() }, [fetchPendingRequests])
  useEffect(() => { if (activeTab === "notifications") fetchNotifications() }, [activeTab, fetchNotifications])

  const type = (data.approvalType || "").toLowerCase()
  const isGroup = type.includes("group")
  const isIndividual = type.includes("individual")

  const refreshNominees = async () => {
    try {
      const res = await fetch(`/api/trustee-nominee-requests?userEmail=${encodeURIComponent(data.owner.email)}`)
      const json = await res.json()
      if (json.nominees) setNominees(json.nominees)
    } catch {}
  }

  const handleApprove = async () => {
    setActionLoading("approve")
    try {
      await fetch("/api/trustee-group-action", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "approve", ownerEmail: data.owner.email }) })
      await refreshNominees()
    } catch {}
    setActionLoading(null)
  }

  const handleReject = async () => {
    setActionLoading("reject")
    try {
      await fetch("/api/trustee-group-action", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "reject", ownerEmail: data.owner.email }) })
      await refreshNominees()
    } catch {}
    setActionLoading(null)
  }

  const handleGiveAccess = async (nomineeId: string) => {
    setGivingAccess(nomineeId)
    try {
      await fetch("/api/add-nominee-role", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nomineeId }) })
      await refreshNominees()
    } catch {}
    setGivingAccess(null)
  }

  const handleIndividualAction = async (nomineeId: string, action: "approve"|"reject") => {
    setIndividualLoading(nomineeId + action)
    try {
      await fetch("/api/trustee-individual-action", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, nomineeId }) })
      setIndividualDone(prev => ({ ...prev, [nomineeId]: action === "approve" ? "approved" : "rejected" }))
      setTimeout(() => refreshNominees(), 1200)
    } catch {}
    setIndividualLoading(null)
  }

  const handleRequestAction = async (notificationId: string, action: "accept"|"reject") => {
    setRequestActionLoading(notificationId + action)
    try {
      await fetch("/api/nominee-request-action", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notificationId, action }) })
      setRequestActionDone(prev => ({ ...prev, [notificationId]: action === "accept" ? "approved" : "rejected" }))
      // Delay refresh so the user sees the confirmation state briefly
      setTimeout(async () => {
        await fetchPendingRequests()
        await fetchNotifications()
      }, 1200)
    } catch {}
    setRequestActionLoading(null)
  }

  const markAllRead = async () => {
    if (!data.trusteeUserId) return
    try {
      await fetch("/api/trustee-notifications/mark-read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trusteeUserId: data.trusteeUserId }) })
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
    } catch {}
  }

  const allRaised = nominees.length > 0 && nominees.every(n => n.status === "pending" || n.status === "accepted" || n.status === "added")
  const unreadCount = notifications.filter(n => !n.is_read).length
  const newNotifs = notifications.filter(n => !n.is_read)
  const displayedNotifs = notifSubTab === "new" ? newNotifs : notifications

  const TABS = [
    { key: "signup",        label: "Sign Up",      icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg> },
    { key: "approval",      label: "Approval",     icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> },
    { key: "notifications", label: "Notifications", icon: <Bell className="w-4 h-4" /> },
  ] as const

  return (
    <div className="bg-white rounded-lg max-w-4xl">
      {/* Tabs */}
      <div className="flex border-b mb-2">
        {TABS.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-8 py-4 text-sm font-medium transition-colors rounded-t-lg relative ${
              activeTab === tab.key ? "bg-gray-100 text-gray-800 border-b-2 border-[#0a2642]" : "text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
            }`}>
            {tab.icon}
            {tab.label}
            {tab.key === "notifications" && unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-orange-400 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      <div className="p-6">
        {/* ── Sign Up tab ── */}
        {activeTab === "signup" && (
          <div className="text-center py-12 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm mb-4">Create your own Legacy Keeper account.</p>
            <a 
              href={`/signup?name=${encodeURIComponent(data.trusteeName || "")}&email=${encodeURIComponent(data.trusteeEmail || "")}&role=trustee&token=${new URLSearchParams(window.location.search).get("token") || ""}`}
              className="inline-block bg-[#0a2642] text-white text-sm font-medium px-8 py-2.5 rounded-md hover:bg-[#0a2642]/90 transition-colors"
            >
              Sign Up
            </a>
          </div>
        )}

        {/* ── Notifications tab ── */}
        {activeTab === "notifications" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#0a2642]" />
                <h2 className="text-base font-semibold text-gray-900">Notifications</h2>
                {unreadCount > 0 && <span className="bg-orange-400 text-white text-xs font-bold rounded-full px-2 py-0.5">{unreadCount}</span>}
              </div>
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mark all read
                </button>
              )}
            </div>

            {/* Sub-tabs: New / All */}
            <div className="flex border-b mb-4">
              {(["new","all"] as const).map(st => (
                <button key={st} onClick={() => setNotifSubTab(st)}
                  className={`py-2.5 px-6 text-sm font-medium border-b-2 transition-colors ${notifSubTab === st ? "border-[#0a2642] text-[#0a2642]" : "border-transparent text-gray-400 hover:text-gray-600"}`}>
                  {st === "new" ? "New" : "All"}
                  {st === "new" && newNotifs.length > 0 && <span className="ml-1.5 bg-blue-100 text-blue-600 text-xs rounded-full px-1.5 py-0.5">{newNotifs.length}</span>}
                  {st === "all" && <span className="ml-1.5 bg-gray-100 text-gray-500 text-xs rounded-full px-1.5 py-0.5">{notifications.length}</span>}
                </button>
              ))}
            </div>

            {notifLoading ? (
              <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0a2642]" /></div>
            ) : displayedNotifs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-400">
                <Bell className="w-10 h-10 text-gray-200" />
                <p className="text-sm">{notifSubTab === "new" ? "No new notifications" : "No notifications yet"}</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {displayedNotifs.map(n => {
                  let ndata: any = {}
                  try { ndata = typeof n.data === "string" ? JSON.parse(n.data) : (n.data ?? {}) } catch {}
                  const isPending = n.type === "nominee_request" && !n.is_read
                  const sections: string[] = Array.isArray(ndata.requestedSections) ? ndata.requestedSections : []
                  return (
                    <div key={n.id} className={`rounded-xl px-4 py-4 flex gap-3 transition-colors ${!n.is_read ? "bg-blue-50/60 border border-blue-100" : "bg-white border border-gray-100"}`}>
                      {!n.is_read && <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />}
                      <div className="flex-1 min-w-0">
                        {/* Nominee identity row */}
                        {ndata.nomineeName && (
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-9 h-9 rounded-full bg-[#0a2642] flex items-center justify-center text-white text-sm font-bold shrink-0">
                              {ndata.nomineeName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{ndata.nomineeName}</p>
                              {ndata.nomineeEmail && <p className="text-xs text-gray-400">{ndata.nomineeEmail}</p>}
                            </div>
                          </div>
                        )}
                        <p className="text-sm font-medium text-gray-800">{n.title}</p>
                        {sections.length > 0 ? (
                          <div className="mt-2">
                            <p className="text-xs text-gray-500 mb-1 font-medium">Requesting access to:</p>
                            <div className="flex flex-wrap gap-1.5">
                              {sections.map(s => <span key={s} className="bg-blue-100 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full border border-blue-200">{s}</span>)}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                        )}
                        {(() => {
                          const msgPart = n.message.includes("Message:") ? n.message.split("Message:")[1]?.trim() : null
                          return msgPart ? <p className="text-xs text-gray-500 mt-2 italic bg-white rounded px-2 py-1 border border-gray-100">"{msgPart}"</p> : null
                        })()}
                        {isPending && (
                          <div className="flex gap-2 mt-3">
                            {requestActionDone[n.id] ? (
                              <span className={`text-xs font-semibold flex items-center gap-1 ${requestActionDone[n.id] === "approved" ? "text-green-600" : "text-red-500"}`}>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {requestActionDone[n.id] === "approved" ? "Approved" : "Rejected"}
                              </span>
                            ) : (
                              <>
                                <Button size="sm" disabled={requestActionLoading !== null} onClick={() => handleRequestAction(n.id, "reject")} className="h-7 text-xs bg-red-300 hover:bg-red-400 text-white px-4 disabled:opacity-60">
                                  {requestActionLoading === n.id + "reject" ? "..." : "Reject"}
                                </Button>
                                <Button size="sm" disabled={requestActionLoading !== null} onClick={() => handleRequestAction(n.id, "accept")} className="h-7 text-xs bg-green-500 hover:bg-green-600 text-white px-4 disabled:opacity-60">
                                  {requestActionLoading === n.id + "accept" ? "..." : "Approve"}
                                </Button>
                              </>
                            )}
                          </div>
                        )}
                        {n.is_read && n.type === "nominee_request" && (
                          <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Handled</p>
                        )}
                        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-gray-400"><Clock className="h-3 w-3" />{timeAgo(n.created)}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Approval tab ── */}
        {activeTab === "approval" && (
          <>
            {(isGroup || isIndividual) && (
              <div className="flex gap-4 bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6">
                <div className="shrink-0">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    {isIndividual ? (
                      <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    ) : <Users className="w-5 h-5 text-blue-600" />}
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-800 mb-1">{isGroup ? "Group Request Approval" : "Individual Request Approval"}</p>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {isGroup
                      ? "Access to specific user information will only be granted if all individual requests from the Nominees are submitted. Once all requests are received, the Trustee is required to approve/reject the group request."
                      : "Access to specific user information can be granted to all nominees even if only one or some request access. Once the trustee approves, the information will be accessible to all nominees."}
                  </p>
                </div>
              </div>
            )}

            <h2 className="text-lg font-bold text-gray-900 mb-1">Dear {data.trusteeName}</h2>
            <p className="text-sm text-gray-600 mb-6">
              You got below requests from the nominees of the user for whom you were appointed as trustee. Please go through their details clearly and then take the desired action needed.
            </p>

            {/* ── Legacy Protocol section ── */}
            <div className="mb-6 space-y-4">
              <ReportIncidentButton
                ownerUserId={data.owner.id}
                trusteeId={data.trusteeId}
                trusteeUserId={data.trusteeUserId ?? ""}
                protocolStatus={protocolStatus}
                protocolId={protocolId}
              />
              <ProtocolStatusIndicator protocolStatus={protocolStatus} />
            </div>

            {nominees.length === 0 ? (
              <p className="text-gray-500 text-sm py-4">No nominees found for this user.</p>
            ) : (
              <div className="flex flex-wrap gap-4 mb-6">
                {nominees.map(nominee => {
                  const raised = nominee.status === "pending" || nominee.status === "accepted"
                  const hasAccess = nominee.status === "added"

                  // ── Direct access mode: Give Access per card, no request needed ──
                  if (!isGroup && !isIndividual) {
                    return (
                      <div key={nominee.id} className="flex flex-col items-center rounded-xl border overflow-hidden w-56 bg-white shadow-sm">
                        <div className={`w-full text-center py-2 text-xs font-semibold ${
                          hasAccess ? "bg-blue-100 text-blue-700"
                          : raised ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                        }`}>
                          {hasAccess ? "Access Given" : raised ? "Request Raised" : "User Without Access"}
                        </div>
                        <div className="mt-6 mb-4 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center w-20 h-20">
                          <NomineeAvatar nominee={nominee} size={80} />
                        </div>
                        <p className="font-semibold text-sm text-gray-900 text-center px-3">{nominee.name}</p>
                        <p className="text-xs text-gray-400 mb-4">Nominee</p>
                        <div className="w-full px-4 mb-4">
                          {hasAccess ? (
                            <p className="text-xs text-green-600 font-semibold text-center py-2">Access Given ✓</p>
                          ) : (
                            <button
                              disabled={givingAccess === nominee.id}
                              onClick={() => handleGiveAccess(nominee.id)}
                              className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60 ${
                                raised
                                  ? "bg-[#0a2642] text-white hover:bg-[#0a2642]/90"
                                  : "border-2 border-[#0a2642] text-[#0a2642] bg-white hover:bg-gray-50"
                              }`}
                            >
                              {givingAccess === nominee.id ? "Giving..." : "Give Access"}
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  }

                  // ── Individual mode: each nominee gets their own Approve/Reject ──
                  if (isIndividual) {
                    const done = individualDone[nominee.id]
                    return (
                      <div key={nominee.id} className="flex flex-col items-center rounded-xl border overflow-hidden w-52 bg-white shadow-sm">
                        <div className={`w-full text-center py-2 text-xs font-semibold ${
                          hasAccess || done === "approved" ? "bg-green-100 text-green-700"
                          : done === "rejected" ? "bg-red-100 text-red-500"
                          : raised ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                        }`}>
                          {hasAccess || done === "approved" ? "Approved"
                          : done === "rejected" ? "Rejected"
                          : raised ? "Request Raised"
                          : "Not Yet Raised"}
                        </div>
                        <div className="mt-5 mb-3 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center w-20 h-20">
                          <NomineeAvatar nominee={nominee} size={80} />
                        </div>
                        <p className="font-semibold text-sm text-gray-900 text-center px-3">{nominee.name}</p>
                        <p className="text-xs text-gray-400 mb-3">Nominee</p>
                        <div className="w-full px-3 mb-4">
                          {hasAccess || done === "approved" ? (
                            <p className="text-xs text-green-600 font-semibold text-center py-1">Access Granted ✓</p>
                          ) : done === "rejected" ? (
                            <p className="text-xs text-red-500 font-semibold text-center py-1">Rejected ✗</p>
                          ) : (
                            <div className="flex gap-2">
                              <button
                                disabled={individualLoading !== null}
                                onClick={() => handleIndividualAction(nominee.id, "reject")}
                                className="flex-1 py-2 rounded-lg text-xs font-semibold bg-red-100 text-red-600 hover:bg-red-200 disabled:opacity-60 transition-colors"
                              >
                                {individualLoading === nominee.id + "reject" ? "..." : "Reject"}
                              </button>
                              <button
                                disabled={individualLoading !== null}
                                onClick={() => handleIndividualAction(nominee.id, "approve")}
                                className="flex-1 py-2 rounded-lg text-xs font-semibold bg-[#0a2642] text-white hover:bg-[#0a2642]/90 disabled:opacity-60 transition-colors"
                              >
                                {individualLoading === nominee.id + "approve" ? "..." : "Approve"}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  }

                  // ── Group mode: show raised/not-raised status, no per-card buttons ──
                  return (
                    <NomineeCard key={nominee.id} nominee={nominee}
                      badgeType={raised || hasAccess ? "raised" : "not-raised"}
                      onViewDetails={raised ? () => { setSelectedNominee(nominee); setModalOpen(true) } : undefined}
                    />
                  )
                })}
              </div>
            )}

            {isGroup && (
              <>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 mb-6 text-sm text-gray-700">
                  <span className="font-semibold">Note:</span>{" "}
                  The "Approve" and "Reject" buttons will be enabled only once all nominees have raised their requests.
                </div>
                <div className="flex gap-4">
                  <Button disabled={!allRaised || actionLoading !== null} onClick={handleReject}
                    className="bg-red-300 hover:bg-red-400 text-white disabled:opacity-60 px-8">
                    {actionLoading === "reject" ? "Rejecting..." : "Reject All"}
                  </Button>
                  <Button disabled={!allRaised || actionLoading !== null} onClick={handleApprove}
                    className="bg-green-400 hover:bg-green-500 text-white disabled:opacity-60 px-8">
                    {actionLoading === "approve" ? "Approving..." : "Approve All"}
                  </Button>
                </div>
              </>
            )}

            {pendingRequests.length > 0 && (
              <div className="mt-8 border-t pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-2 h-2 rounded-full bg-amber-500" />
                  <h3 className="text-base font-semibold text-gray-800">
                    Pending Access Requests
                    <span className="ml-2 bg-amber-100 text-amber-700 text-xs font-medium px-2 py-0.5 rounded-full">{pendingRequests.length}</span>
                  </h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Nominees have requested access to specific sections. Review and approve or reject their requests below.
                </p>
                <div className="flex flex-col gap-3">
                  {pendingRequests.map(req => (
                    <div key={req.id} className="border border-amber-200 rounded-xl p-4 bg-amber-50/50 hover:bg-amber-50 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-9 h-9 rounded-full bg-[#0a2642] flex items-center justify-center text-white text-sm font-bold shrink-0">
                              {req.nomineeName?.charAt(0)?.toUpperCase() ?? "?"}
                            </div>
                            <div>
                              <p className="font-semibold text-sm text-gray-900">{req.nomineeName}</p>
                              <p className="text-xs text-gray-500">{req.nomineeEmail}</p>
                            </div>
                          </div>
                          {req.requestedSections.length > 0 && (
                            <div className="mt-2">
                              <p className="text-xs text-gray-600 mb-1.5 font-medium">Requesting access to:</p>
                              <div className="flex flex-wrap gap-1.5">
                                {req.requestedSections.map(s => (
                                  <span key={s} className="bg-blue-100 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full border border-blue-200">{s}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          {req.message && (() => {
                            const msgPart = req.message.includes("Message:") ? req.message.split("Message:")[1]?.trim() : null
                            return msgPart ? <p className="text-xs text-gray-600 mt-2 italic bg-white rounded px-2.5 py-1.5 border border-gray-200">"{msgPart}"</p> : null
                          })()}
                          <p className="mt-2 flex items-center gap-1 text-[11px] text-gray-400">
                            <Clock className="h-3 w-3" />
                            {timeAgo(req.createdAt)}
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          {requestActionDone[req.id] ? (
                            <span className={`text-sm font-semibold flex items-center gap-1.5 px-4 py-2 rounded-lg ${requestActionDone[req.id] === "approved" ? "text-green-700 bg-green-100" : "text-red-600 bg-red-100"}`}>
                              <CheckCircle2 className="w-4 h-4" />
                              {requestActionDone[req.id] === "approved" ? "Approved" : "Rejected"}
                            </span>
                          ) : (
                            <>
                              <Button size="sm" disabled={requestActionLoading !== null} onClick={() => handleRequestAction(req.id, "reject")} className="bg-red-500 hover:bg-red-600 text-white px-5 disabled:opacity-60">
                                {requestActionLoading === req.id + "reject" ? "Rejecting..." : "Reject"}
                              </Button>
                              <Button size="sm" disabled={requestActionLoading !== null} onClick={() => handleRequestAction(req.id, "accept")} className="bg-green-500 hover:bg-green-600 text-white px-5 disabled:opacity-60">
                                {requestActionLoading === req.id + "accept" ? "Approving..." : "Approve"}
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Nominee Details</DialogTitle></DialogHeader>
          {selectedNominee && (
            <div className="flex flex-col items-center gap-3 pt-2">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                <NomineeAvatar nominee={selectedNominee} size={80} />
              </div>
              <div className="text-center">
                <p className="font-bold text-lg">{selectedNominee.name}</p>
                <p className="text-sm text-gray-500">{selectedNominee.email}</p>
              </div>
              <div className="w-full space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Relationship</span><span className="font-medium">{selectedNominee.relationship}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Phone</span><span className="font-medium">{selectedNominee.phone}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Status</span><span className="font-medium capitalize">{selectedNominee.status}</span></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
