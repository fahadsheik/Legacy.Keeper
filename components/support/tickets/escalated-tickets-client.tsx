"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { EscalatedStatsBar } from "./escalated-stats-bar";
import { EscalatedFilters } from "./escalated-filters";
import { EscalatedTable } from "./escalated-table";
import { EscalationReasonModal } from "./escalation-reason-modal";

export type EscPriority = "critical" | "high";
export type EscStatus = "escalated" | "under_review" | "pending_manager" | "resolved";
export type EscReason =
  | "Verification Delay"
  | "Complex Issue"
  | "SLA Breached"
  | "User Complaint"
  | "Legal / Compliance"
  | "Payment Dispute"
  | "Emergency Access";

export interface EscalatedTicket {
  id: string;
  user: string;
  email: string;
  issueType: string;
  priority: EscPriority;
  status: EscStatus;
  escalationReason: EscReason;
  escalationNote: string;
  escalatedBy: string;
  escalatedTo: string;
  escalatedAt: string;
  createdAt: string;
  slaBreachedMinutes: number;   // how long past SLA (positive = breached)
  waitingHours: number;
  messageCount: number;
  tags: string[];
  contactAttempts: number;
}

const TICKETS: EscalatedTicket[] = [
  {
    id: "E001", user: "Sanjay Gupta",   email: "sanjay@example.com",  issueType: "Emergency Access",
    priority: "critical", status: "escalated",       escalationReason: "Verification Delay",
    escalationNote: "User has been waiting 3+ hours for emergency vault access. Death certificate uploaded but verification stuck.",
    escalatedBy: "Riya Kapoor", escalatedTo: "Senior Support Manager",
    escalatedAt: "2025-04-29T06:00:00Z", createdAt: "2025-04-29T03:00:00Z",
    slaBreachedMinutes: 120, waitingHours: 6, messageCount: 8, tags: ["emergency", "vault", "urgent"], contactAttempts: 2,
  },
  {
    id: "E002", user: "Anita Sharma",   email: "anita@example.com",   issueType: "Payment Failed",
    priority: "high",     status: "under_review",    escalationReason: "Payment Dispute",
    escalationNote: "₹1000 deducted twice. User threatening legal action. Razorpay dispute raised.",
    escalatedBy: "Karan Mehta", escalatedTo: "Finance Team",
    escalatedAt: "2025-04-28T14:00:00Z", createdAt: "2025-04-28T10:00:00Z",
    slaBreachedMinutes: 60, waitingHours: 4, messageCount: 12, tags: ["refund", "double-charge", "razorpay"], contactAttempts: 3,
  },
  {
    id: "E003", user: "Deepak Nair",    email: "deepak@example.com",  issueType: "Account Access",
    priority: "critical", status: "pending_manager", escalationReason: "Legal / Compliance",
    escalationNote: "Court order received for account data. Legal team needs to review before any action.",
    escalatedBy: "Amit Tiwari", escalatedTo: "Legal Counsel",
    escalatedAt: "2025-04-28T09:00:00Z", createdAt: "2025-04-27T15:00:00Z",
    slaBreachedMinutes: 240, waitingHours: 18, messageCount: 5, tags: ["legal", "court-order", "compliance"], contactAttempts: 1,
  },
  {
    id: "E004", user: "Pooja Reddy",    email: "pooja@example.com",   issueType: "Nominee Setup",
    priority: "high",     status: "escalated",       escalationReason: "Complex Issue",
    escalationNote: "Nominee email domain blocked by corporate firewall. Standard fix not working. Needs technical team.",
    escalatedBy: "Riya Kapoor", escalatedTo: "Technical Team",
    escalatedAt: "2025-04-28T11:30:00Z", createdAt: "2025-04-28T08:00:00Z",
    slaBreachedMinutes: 30, waitingHours: 3, messageCount: 6, tags: ["nominee", "email", "technical"], contactAttempts: 2,
  },
  {
    id: "E005", user: "Ramesh Kumar",   email: "ramesh@example.com",  issueType: "Subscription",
    priority: "high",     status: "under_review",    escalationReason: "User Complaint",
    escalationNote: "User posted negative review on social media. Requesting full refund and threatening chargeback.",
    escalatedBy: "Karan Mehta", escalatedTo: "Customer Success Manager",
    escalatedAt: "2025-04-27T16:00:00Z", createdAt: "2025-04-27T12:00:00Z",
    slaBreachedMinutes: 90, waitingHours: 8, messageCount: 15, tags: ["refund", "social-media", "chargeback"], contactAttempts: 4,
  },
  {
    id: "E006", user: "Sunita Joshi",   email: "sunita@example.com",  issueType: "Emergency Access",
    priority: "critical", status: "pending_manager", escalationReason: "SLA Breached",
    escalationNote: "SLA breached by 4 hours. Nominee trying to access deceased user's documents. Requires immediate attention.",
    escalatedBy: "Amit Tiwari", escalatedTo: "Senior Support Manager",
    escalatedAt: "2025-04-27T10:00:00Z", createdAt: "2025-04-27T04:00:00Z",
    slaBreachedMinutes: 240, waitingHours: 10, messageCount: 9, tags: ["emergency", "nominee", "sla"], contactAttempts: 3,
  },
];

const TICKET_TABS = [
  { label: "Open Tickets",      href: "/support/tickets/open",      key: "open" },
  { label: "My Assigned",       href: "/support/tickets/assigned",  key: "assigned" },
  { label: "Resolved Tickets",  href: "/support/tickets/resolved",  key: "resolved" },
  { label: "Escalated Tickets", href: "/support/tickets/escalated", key: "escalated" },
];

export type EscSortKey = "escalationReason" | "createdAt" | "waitingHours" | "priority";

interface Props { agentName: string; }

export function EscalatedTicketsClient({ agentName }: Props) {
  const [tickets, setTickets] = useState<EscalatedTicket[]>(TICKETS);
  const [sortKey, setSortKey] = useState<EscSortKey>("waitingHours");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterReason, setFilterReason] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterEscTo, setFilterEscTo] = useState("all");
  const [search, setSearch] = useState("");
  const [detailTicket, setDetailTicket] = useState<EscalatedTicket | null>(null);

  const filtered = useMemo(() => {
    let list = [...tickets];
    if (filterPriority !== "all") list = list.filter(t => t.priority === filterPriority);
    if (filterReason !== "all") list = list.filter(t => t.escalationReason === filterReason);
    if (filterStatus !== "all") list = list.filter(t => t.status === filterStatus);
    if (filterEscTo !== "all") list = list.filter(t => t.escalatedTo === filterEscTo);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.user.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) ||
        t.issueType.toLowerCase().includes(q) || t.escalationNote.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      let av: number | string, bv: number | string;
      if (sortKey === "escalationReason") { av = a.escalationReason; bv = b.escalationReason; }
      else if (sortKey === "createdAt") { av = new Date(a.createdAt).getTime(); bv = new Date(b.createdAt).getTime(); }
      else if (sortKey === "waitingHours") { av = a.waitingHours; bv = b.waitingHours; }
      else { av = a.priority === "critical" ? 2 : 1; bv = b.priority === "critical" ? 2 : 1; }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [tickets, filterPriority, filterReason, filterStatus, filterEscTo, search, sortKey, sortDir]);

  const resolveTicket = (id: string) =>
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: "resolved" as EscStatus } : t));

  const updateStatus = (id: string, status: EscStatus) =>
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status } : t));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Escalated Tickets</h1>
        <p className="text-sm text-gray-500 mt-0.5">High-priority issues requiring senior attention</p>
      </div>

      <div className="flex gap-1 border-b border-gray-200">
        {TICKET_TABS.map(tab => (
          <Link key={tab.href} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.key === "escalated"
                ? "border-[#0f4c75] text-[#0f4c75]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}>
            {tab.label}
          </Link>
        ))}
      </div>

      <EscalatedStatsBar tickets={tickets} />

      <EscalatedFilters
        search={search} setSearch={setSearch}
        filterPriority={filterPriority} setFilterPriority={setFilterPriority}
        filterReason={filterReason} setFilterReason={setFilterReason}
        filterStatus={filterStatus} setFilterStatus={setFilterStatus}
        filterEscTo={filterEscTo} setFilterEscTo={setFilterEscTo}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        resultCount={filtered.length} totalCount={tickets.length}
      />

      <EscalatedTable
        tickets={filtered}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        onViewDetail={setDetailTicket}
        onResolve={resolveTicket}
        onUpdateStatus={updateStatus}
      />

      {detailTicket && (
        <EscalationReasonModal ticket={detailTicket} onClose={() => setDetailTicket(null)} />
      )}
    </div>
  );
}
