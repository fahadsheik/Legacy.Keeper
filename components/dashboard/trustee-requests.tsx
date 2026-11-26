"use client"
import { useEffect, useState } from "react"
import { useRole } from "@/components/dashboard/role-context"
import { Button } from "@/components/ui/button"
import { Users } from "lucide-react"
import Image from "next/image"
import { getPocketBase } from "@/lib/pocketbase/client"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Nominee {
  id: string
  name: string
  email: string
  relationship: string
  phone: string
  profile_photo_url?: string | null
  status: string
}

type Tab = "signup" | "approval"

function NomineeAvatar({ nominee, size = 64 }: { nominee: Nominee; size?: number }) {
  if (nominee.profile_photo_url) {
    return (
      <Image
        src={nominee.profile_photo_url}
        alt={nominee.name}
        width={size}
        height={size}
        className="object-cover w-full h-full"
      />
    )
  }
  return (
    <span className="font-bold text-gray-500" style={{ fontSize: size * 0.4 }}>
      {nominee.name?.charAt(0).toUpperCase() || "?"}
    </span>
  )
}

// ── Group Approval ────────────────────────────────────────────────────────────
function GroupApproval({
  nominees, currentUserName, onViewDetails, onApprove, onReject, actionLoading,
}: {
  nominees: Nominee[]
  currentUserName: string
  onViewDetails: (n: Nominee) => void
  onApprove: () => void
  onReject: () => void
  actionLoading: "approve" | "reject" | null
}) {
  const allRaised =
    nominees.length > 0 &&
    nominees.every(n => n.status === "pending" || n.status === "accepted")

  return (
    <>
      <div className="flex gap-4 bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6">
        <div className="shrink-0">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
        </div>
        <div>
          <p className="font-semibold text-gray-800 mb-1">Group Request Approval</p>
          <p className="text-sm text-gray-600 leading-relaxed">
            This Section outlines the group request approval process: Access to specific user information will only be
            granted if all individual requests from the Nominees are submitted. Once all the requests are received, the
            Trustee is required to approve/reject the group request for access to user information
          </p>
        </div>
      </div>

      <h2 className="text-lg font-bold text-gray-900 mb-1">Dear {currentUserName}</h2>
      <p className="text-sm text-gray-600 mb-6">
        You got below requests from the nominees of the user for whom you were appointed as trustee. Please go through
        their details clearly and then take the desired action needed. You can refer to the guidelines related to
        "Group Request Approval" if needed.
      </p>

      <div className="flex flex-wrap gap-4 mb-6">
        {nominees.map(nominee => {
          const raised = nominee.status === "pending" || nominee.status === "accepted"
          return (
            <div
              key={nominee.id}
              className={`flex flex-col items-center rounded-lg border overflow-hidden w-44 ${raised ? "bg-green-50" : "bg-white"}`}
            >
              <div className={`w-full text-center py-1.5 text-xs font-semibold ${raised ? "bg-green-100 text-green-700" : "bg-red-100 text-red-500"}`}>
                {raised ? "Request Raised" : "Not Yet Raised"}
              </div>
              <div className="mt-4 mb-2 w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                <NomineeAvatar nominee={nominee} size={64} />
              </div>
              <p className="font-semibold text-sm text-gray-800 text-center px-2">{nominee.name}</p>
              <p className="text-xs text-gray-500 mb-1">Nominee</p>
              {raised ? (
                <button className="text-xs text-blue-600 underline mb-3" onClick={() => onViewDetails(nominee)}>
                  View Nominee Details
                </button>
              ) : (
                <div className="mb-3" />
              )}
            </div>
          )
        })}
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 mb-6 text-sm text-gray-700">
        <span className="font-semibold">Note:</span> The "Approve" and "Reject" Buttons will be enabled only if all
        the nominee requests are received. You can approve/reject after that.
      </div>

      <div className="flex gap-3">
        <Button disabled={!allRaised || actionLoading !== null} onClick={onReject}
          className="bg-red-300 hover:bg-red-400 text-white px-8 disabled:opacity-60">
          {actionLoading === "reject" ? "Rejecting..." : "Reject"}
        </Button>
        <Button disabled={!allRaised || actionLoading !== null} onClick={onApprove}
          className="bg-green-400 hover:bg-green-500 text-white px-8 disabled:opacity-60">
          {actionLoading === "approve" ? "Approving..." : "Approve"}
        </Button>
      </div>
    </>
  )
}

// ── Individual Approval ───────────────────────────────────────────────────────
function IndividualApproval({
  nominees, currentUserName, onViewDetails, onApprove, onReject, actionLoading,
}: {
  nominees: Nominee[]
  currentUserName: string
  onViewDetails: (n: Nominee) => void
  onApprove: () => void
  onReject: () => void
  actionLoading: "approve" | "reject" | null
}) {
  return (
    <>
      <div className="flex gap-4 bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6">
        <div className="shrink-0">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
        </div>
        <div>
          <p className="font-semibold text-gray-800 mb-1">Individual Request Approval</p>
          <p className="text-sm text-gray-600 leading-relaxed">
            This Section outlines the Individual request approval process: Access to specific user information can be
            granted to all the nominee of the user even if only one or some of the nominees requests for access. Once
            the trustee approves the specific user information will be accessible to all the nominees of the user.
          </p>
        </div>
      </div>

      <h2 className="text-lg font-bold text-gray-900 mb-1">Dear {currentUserName}</h2>
      <p className="text-sm text-gray-600 mb-6">
        You got below requests from the nominees of the user for whom you were appointed as trustee. Please go through
        their details clearly and then take the desired action needed. You can refer to the guidelines related to
        "Individual Request Approval" if needed.
      </p>

      <div className="flex flex-wrap gap-4 mb-6">
        {nominees.map(nominee => (
          <div key={nominee.id} className="flex flex-col items-center rounded-lg border overflow-hidden w-44 bg-white">
            <div className="w-full text-center py-1.5 text-xs font-semibold bg-red-100 text-red-500">
              Not Yet Raised
            </div>
            <div className="mt-4 mb-2 w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
              <NomineeAvatar nominee={nominee} size={64} />
            </div>
            <p className="font-semibold text-sm text-gray-800 text-center px-2">{nominee.name}</p>
            <p className="text-xs text-gray-500 mb-3">Nominee</p>
          </div>
        ))}
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 mb-6 text-sm text-gray-700">
        <span className="font-semibold">Note:</span> Once you "Approve" or "Reject" even one of these nominee's
        request the decision will be applicable for all the other nominees related to the user
      </div>

      <div className="flex gap-3">
        <Button disabled={actionLoading !== null} onClick={onReject}
          className="bg-red-300 hover:bg-red-400 text-white px-8 disabled:opacity-60">
          {actionLoading === "reject" ? "Rejecting..." : "Reject"}
        </Button>
        <Button disabled={actionLoading !== null} onClick={onApprove}
          className="bg-green-400 hover:bg-green-500 text-white px-8 disabled:opacity-60">
          {actionLoading === "approve" ? "Approving..." : "Approve"}
        </Button>
      </div>
    </>
  )
}

// ── Direct Access (No Request) ────────────────────────────────────────────────
function DirectAccessApproval({
  nominees, currentUserName, onGiveAccess, givingAccess,
}: {
  nominees: Nominee[]
  currentUserName: string
  onGiveAccess: (id: string) => void
  givingAccess: string | null
}) {
  return (
    <>
      <h2 className="text-lg font-bold text-gray-900 mb-1">Dear {currentUserName}</h2>
      <p className="text-sm text-gray-600 mb-6">
        You got below requests from the nominees of the user for whom you were appointed as trustee. Please go through
        their details clearly and then take the desired action needed. You can refer to the guidelines related to
        "Individual Request Approval" if needed.
      </p>

      <div className="flex flex-wrap gap-4">
        {nominees.map(nominee => {
          const raised = nominee.status === "pending" || nominee.status === "accepted"
          const hasAccess = nominee.status === "added"
          const isLoading = givingAccess === nominee.id

          return (
            <div key={nominee.id} className="flex flex-col items-center rounded-lg border overflow-hidden w-44 bg-white">
              <div className={`w-full text-center py-1.5 text-xs font-semibold ${
                raised ? "bg-green-100 text-green-700"
                : hasAccess ? "bg-blue-100 text-blue-700"
                : "bg-amber-100 text-amber-700"
              }`}>
                {raised ? "Request Raised" : hasAccess ? "Access Given" : "User Without Access"}
              </div>
              <div className="mt-4 mb-2 w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                <NomineeAvatar nominee={nominee} size={64} />
              </div>
              <p className="font-semibold text-sm text-gray-800 text-center px-2">{nominee.name}</p>
              <p className="text-xs text-gray-500 mb-3">Nominee</p>
              {!hasAccess ? (
                <button
                  disabled={isLoading}
                  onClick={() => onGiveAccess(nominee.id)}
                  className={`mb-3 w-32 py-1.5 rounded text-sm font-medium transition-colors disabled:opacity-60 ${
                    raised
                      ? "bg-[#0a2642] text-white hover:bg-[#0a2642]/90"
                      : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {isLoading ? "Giving..." : "Give Access"}
                </button>
              ) : (
                <div className="mb-3 text-xs text-green-600 font-semibold">Access Given ✓</div>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function TrusteeRequests() {
  const { currentRole } = useRole()
  const [activeTab, setActiveTab] = useState<Tab>("approval")
  const [loading, setLoading] = useState(false)
  const [nominees, setNominees] = useState<Nominee[]>([])
  const [error, setError] = useState<string | null>(null)
  const [currentUserName, setCurrentUserName] = useState<string>("Trustee")
  const [approvalType, setApprovalType] = useState<string | null>(null)
  const [selectedNominee, setSelectedNominee] = useState<Nominee | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState<"approve" | "reject" | null>(null)
  const [givingAccess, setGivingAccess] = useState<string | null>(null)

  useEffect(() => {
    const pb = getPocketBase()
    const model = pb.authStore.model as any
    setCurrentUserName(model?.name || model?.email?.split("@")[0] || "Trustee")
  }, [])

  const fetchNominees = () => {
    if (!currentRole || currentRole.name !== "trustee" || !currentRole.relatedUser?.email) return
    setLoading(true)
    setError(null)
    fetch(`/api/trustee-nominee-requests?userEmail=${encodeURIComponent(currentRole.relatedUser.email)}`)
      .then(res => res.json())
      .then(data => setNominees(data.nominees || []))
      .catch(() => setError("Failed to load nominee requests"))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!currentRole || currentRole.name !== "trustee") return
    fetchNominees()

    async function fetchApprovalType() {
      const pb = getPocketBase()
      const model = pb.authStore.model as any
      const trusteeEmail = model?.email
      if (!trusteeEmail || !currentRole?.relatedUser?.email) return
      try {
        const inviterResult = await pb.collection("users").getList(1, 1, {
          filter: `email = "${currentRole.relatedUser.email}"`,
          fields: "id",
        })
        const inviterId = inviterResult.items[0]?.id
        if (!inviterId) return
        const trusteeResult = await pb.collection("trustees").getList(1, 1, {
          filter: `email = "${trusteeEmail}" && user_id = "${inviterId}"`,
          fields: "approval_type",
        })
        if (trusteeResult.items[0]?.approval_type) setApprovalType(trusteeResult.items[0].approval_type)
      } catch {}
    }
    fetchApprovalType()
  }, [currentRole])

  if (!currentRole || currentRole.name !== "trustee") return null

  const type = (approvalType || "").toLowerCase()
  const isGroup = type.includes("group")
  const isIndividual = type.includes("individual")

  const handleApprove = async () => {
    setActionLoading("approve")
    try {
      await fetch("/api/send-nominee-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve", nomineeIds: nominees.map(n => n.id) }),
      })
      fetchNominees()
    } catch {}
    setActionLoading(null)
  }

  const handleReject = async () => {
    setActionLoading("reject")
    try {
      await fetch("/api/send-nominee-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject", nomineeIds: nominees.map(n => n.id) }),
      })
      fetchNominees()
    } catch {}
    setActionLoading(null)
  }

  const handleGiveAccess = async (nomineeId: string) => {
    setGivingAccess(nomineeId)
    try {
      await fetch("/api/add-nominee-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomineeId }),
      })
      fetchNominees()
    } catch {}
    setGivingAccess(null)
  }

  const sharedProps = {
    nominees,
    currentUserName,
    onViewDetails: (n: Nominee) => { setSelectedNominee(n); setModalOpen(true) },
  }

  return (
    <div className="bg-white rounded-lg border">
      {/* Tabs */}
      <div className="flex border-b">
        {(["signup", "approval"] as Tab[]).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-2 px-8 py-4 text-sm font-medium transition-colors border-b-2 ${
              activeTab === tab
                ? "border-[#0a2642] text-[#0a2642]"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab === "signup" ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" />
                <line x1="22" y1="11" x2="16" y2="11" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {tab === "signup" ? "Sign Up" : "Approval"}
          </button>
        ))}
      </div>

      <div className="p-6">
        {activeTab === "signup" && (
          <div className="text-center py-12 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">Sign up information will appear here.</p>
          </div>
        )}

        {activeTab === "approval" && (
          <>
            {loading ? (
              <div className="flex gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-44 h-56 rounded-lg bg-gray-100 animate-pulse" />
                ))}
              </div>
            ) : error ? (
              <p className="text-red-500 text-sm">{error}</p>
            ) : nominees.length === 0 ? (
              <p className="text-gray-500 text-sm py-4">No nominees found for this user.</p>
            ) : isGroup ? (
              <GroupApproval {...sharedProps} onApprove={handleApprove} onReject={handleReject} actionLoading={actionLoading} />
            ) : isIndividual ? (
              <IndividualApproval {...sharedProps} onApprove={handleApprove} onReject={handleReject} actionLoading={actionLoading} />
            ) : (
              <DirectAccessApproval {...sharedProps} onGiveAccess={handleGiveAccess} givingAccess={givingAccess} />
            )}
          </>
        )}
      </div>

      {/* Nominee details modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Nominee Details</DialogTitle>
          </DialogHeader>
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
                <div className="flex justify-between">
                  <span className="text-gray-500">Relationship</span>
                  <span className="font-medium">{selectedNominee.relationship}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Phone</span>
                  <span className="font-medium">{selectedNominee.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status</span>
                  <span className="font-medium capitalize">{selectedNominee.status}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
