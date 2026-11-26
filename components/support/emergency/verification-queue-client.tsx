"use client";

import { useState, useMemo } from "react";
import { EmergencyTabs } from "./emergency-tabs";
import { VerificationStatsBar } from "./verification-stats-bar";
import { VerificationFilters } from "./verification-filters";
import { VerificationTable } from "./verification-table";
import { VerificationDetailModal } from "./verification-detail-modal";

export type VerificationStatus = "pending" | "approved" | "denied" | "info_requested";
export type VerificationReason = "Medical" | "Legal" | "Financial" | "Death" | "Incapacitation";

export interface VerificationRequest {
  id: string;
  requestorName: string;
  requestorEmail: string;
  requestorRelation: string;
  userName: string;
  userEmail: string;
  reason: VerificationReason;
  status: VerificationStatus;
  timeLeftMinutes: number;       // negative = overdue
  requestedAt: string;
  documents: { name: string; type: string; uploaded: boolean }[];
  notes: string;
  priority: "urgent" | "high" | "normal";
  contactAttempts: number;
}

export const REQUESTS: VerificationRequest[] = [
  {
    id: "E001", requestorName: "Priya Sharma",  requestorEmail: "priya@example.com",  requestorRelation: "Spouse",
    userName: "Ramesh Gupta",  userEmail: "ramesh@example.com",
    reason: "Medical",   status: "pending",        timeLeftMinutes: 14,  requestedAt: "2025-04-29T07:00:00Z",
    priority: "urgent",
    documents: [
      { name: "Death Certificate", type: "pdf", uploaded: true },
      { name: "Government ID",     type: "pdf", uploaded: true },
      { name: "Proof of Relation", type: "pdf", uploaded: false },
    ],
    notes: "Requestor claims spouse is incapacitated. Death certificate uploaded but proof of relation missing.",
    contactAttempts: 2,
  },
  {
    id: "E002", requestorName: "Rahul Verma",   requestorEmail: "rahul@example.com",  requestorRelation: "Son",
    userName: "Sunil Verma",   userEmail: "sunil@example.com",
    reason: "Financial", status: "pending",        timeLeftMinutes: 28,  requestedAt: "2025-04-29T06:30:00Z",
    priority: "high",
    documents: [
      { name: "Death Certificate", type: "pdf", uploaded: true },
      { name: "Government ID",     type: "pdf", uploaded: true },
      { name: "Legal Authorization",type: "pdf",uploaded: true },
    ],
    notes: "All documents uploaded. Awaiting agent verification of death certificate authenticity.",
    contactAttempts: 1,
  },
  {
    id: "E003", requestorName: "Ananya Patel",  requestorEmail: "ananya@example.com", requestorRelation: "Daughter",
    userName: "Kiran Patel",   userEmail: "kiran@example.com",
    reason: "Death",     status: "info_requested", timeLeftMinutes: -15, requestedAt: "2025-04-29T04:00:00Z",
    priority: "urgent",
    documents: [
      { name: "Death Certificate", type: "pdf", uploaded: true },
      { name: "Government ID",     type: "pdf", uploaded: false },
    ],
    notes: "Government ID missing. Requested via email 2 hours ago. No response yet.",
    contactAttempts: 3,
  },
  {
    id: "E004", requestorName: "Vikram Singh",  requestorEmail: "vikram@example.com", requestorRelation: "Brother",
    userName: "Arjun Singh",   userEmail: "arjun@example.com",
    reason: "Legal",     status: "approved",       timeLeftMinutes: 120, requestedAt: "2025-04-28T14:00:00Z",
    priority: "normal",
    documents: [
      { name: "Court Order",       type: "pdf", uploaded: true },
      { name: "Government ID",     type: "pdf", uploaded: true },
      { name: "Legal Authorization",type: "pdf",uploaded: true },
    ],
    notes: "Court order verified. Access granted to financial documents only.",
    contactAttempts: 1,
  },
  {
    id: "E005", requestorName: "Meera Nair",    requestorEmail: "meera@example.com",  requestorRelation: "Nominee",
    userName: "Rajan Nair",    userEmail: "rajan@example.com",
    reason: "Death",     status: "denied",         timeLeftMinutes: 0,   requestedAt: "2025-04-28T10:00:00Z",
    priority: "normal",
    documents: [
      { name: "Death Certificate", type: "pdf", uploaded: true },
      { name: "Government ID",     type: "pdf", uploaded: true },
    ],
    notes: "Denied — requestor not listed as nominee in the account. Referred to legal process.",
    contactAttempts: 2,
  },
];

export type VQSortKey = "timeLeftMinutes" | "requestedAt";

export function VerificationQueueClient() {
  const [requests, setRequests] = useState<VerificationRequest[]>(REQUESTS);
  const [sortKey, setSortKey] = useState<VQSortKey>("timeLeftMinutes");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [filterReason, setFilterReason] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [search, setSearch] = useState("");
  const [detailRequest, setDetailRequest] = useState<VerificationRequest | null>(null);

  const filtered = useMemo(() => {
    let list = [...requests];
    if (filterReason !== "all") list = list.filter(r => r.reason === filterReason);
    if (filterStatus !== "all") list = list.filter(r => r.status === filterStatus);
    if (filterPriority !== "all") list = list.filter(r => r.priority === filterPriority);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(r =>
        r.requestorName.toLowerCase().includes(q) || r.userName.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) || r.requestorEmail.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      const av = sortKey === "timeLeftMinutes" ? a.timeLeftMinutes : new Date(a.requestedAt).getTime();
      const bv = sortKey === "timeLeftMinutes" ? b.timeLeftMinutes : new Date(b.requestedAt).getTime();
      return sortDir === "asc" ? av - bv : bv - av;
    });
    return list;
  }, [requests, filterReason, filterStatus, filterPriority, search, sortKey, sortDir]);

  const updateStatus = (id: string, status: VerificationStatus) =>
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Emergency Handling</h1>
        <p className="text-sm text-gray-500 mt-0.5">Verification queue for emergency access requests</p>
      </div>

      <EmergencyTabs />

      <VerificationStatsBar requests={requests} />

      <VerificationFilters
        search={search} setSearch={setSearch}
        filterReason={filterReason} setFilterReason={setFilterReason}
        filterStatus={filterStatus} setFilterStatus={setFilterStatus}
        filterPriority={filterPriority} setFilterPriority={setFilterPriority}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        resultCount={filtered.length} totalCount={requests.length}
      />

      <VerificationTable
        requests={filtered}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        onViewDetail={setDetailRequest}
        onUpdateStatus={updateStatus}
      />

      {detailRequest && (
        <VerificationDetailModal
          request={detailRequest}
          onClose={() => setDetailRequest(null)}
          onApprove={() => { updateStatus(detailRequest.id, "approved"); setDetailRequest(null); }}
          onDeny={() => { updateStatus(detailRequest.id, "denied"); setDetailRequest(null); }}
          onRequestInfo={() => { updateStatus(detailRequest.id, "info_requested"); setDetailRequest(null); }}
        />
      )}
    </div>
  );
}
