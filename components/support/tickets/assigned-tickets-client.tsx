"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { AssignedStatsBar } from "./assigned-stats-bar";
import { AssignedFilters } from "./assigned-filters";
import { AssignedTable } from "./assigned-table";
import { TemplateResponseModal } from "./template-response-modal";

export type Priority = "critical" | "high" | "medium" | "low";
export type AssignedStatus = "in_progress" | "awaiting_response" | "pending_info";

export interface AssignedTicket {
  id: string;
  user: string;
  email: string;
  phone?: string;
  plan: "trial" | "basic" | "paid";
  issueType: string;
  priority: Priority;
  status: AssignedStatus;
  slaMinutes: number;
  responseDeadlineMinutes: number;
  assignedAt: string;
  lastReply: string | null;
  messageCount: number;
  tags: string[];
  userContext: {
    accountAge: string;
    lastLogin: string;
    openTickets: number;
    plan: string;
  };
}

const TICKETS: AssignedTicket[] = [
  {
    id: "T003", user: "Neha Sharma",   email: "neha@example.com",   phone: "+91 98765 43210",
    plan: "paid",  issueType: "Nominee Add",      priority: "high",     status: "awaiting_response",
    slaMinutes: 60,  responseDeadlineMinutes: 45,  assignedAt: "2025-04-29T07:00:00Z", lastReply: "2025-04-29T07:30:00Z",
    messageCount: 3, tags: ["nominee", "email"],
    userContext: { accountAge: "8 months", lastLogin: "Today 9:12am", openTickets: 1, plan: "Paid Annual" },
  },
  {
    id: "T004", user: "Vikram Singh",  email: "vikram@example.com", phone: "+91 87654 32109",
    plan: "trial", issueType: "Trial Extension",  priority: "medium",   status: "in_progress",
    slaMinutes: 180, responseDeadlineMinutes: 120, assignedAt: "2025-04-29T08:00:00Z", lastReply: null,
    messageCount: 1, tags: ["trial", "subscription"],
    userContext: { accountAge: "12 days", lastLogin: "Today 8:45am", openTickets: 1, plan: "Trial (2 days left)" },
  },
  {
    id: "T006", user: "Aditya Joshi",  email: "aditya@example.com",
    plan: "paid",  issueType: "Will Document",    priority: "medium",   status: "in_progress",
    slaMinutes: 200, responseDeadlineMinutes: 180, assignedAt: "2025-04-29T09:00:00Z", lastReply: "2025-04-29T09:15:00Z",
    messageCount: 2, tags: ["will", "pdf"],
    userContext: { accountAge: "14 months", lastLogin: "Today 9:00am", openTickets: 1, plan: "Paid Annual" },
  },
  {
    id: "T009", user: "Sneha Kulkarni",email: "sneha@example.com",
    plan: "paid",  issueType: "Payment Failed",   priority: "critical", status: "awaiting_response",
    slaMinutes: -60, responseDeadlineMinutes: -30, assignedAt: "2025-04-29T03:00:00Z", lastReply: "2025-04-29T05:00:00Z",
    messageCount: 5, tags: ["refund", "razorpay"],
    userContext: { accountAge: "2 years", lastLogin: "Yesterday", openTickets: 2, plan: "Paid Annual" },
  },
  {
    id: "T012", user: "Suresh Rao",    email: "suresh@example.com",
    plan: "basic", issueType: "General Query",    priority: "low",      status: "pending_info",
    slaMinutes: 720, responseDeadlineMinutes: 600, assignedAt: "2025-04-29T10:15:00Z", lastReply: null,
    messageCount: 1, tags: ["general"],
    userContext: { accountAge: "3 months", lastLogin: "2 days ago", openTickets: 1, plan: "Basic" },
  },
];

const PRIORITY_ORDER: Record<Priority, number> = { critical: 4, high: 3, medium: 2, low: 1 };

export const TICKET_TABS = [
  { label: "Open Tickets",      href: "/support/tickets/open",      key: "open" },
  { label: "My Assigned",       href: "/support/tickets/assigned",  key: "assigned" },
  { label: "Resolved Tickets",  href: "/support/tickets/resolved",  key: "resolved" },
  { label: "Escalated Tickets", href: "/support/tickets/escalated", key: "escalated" },
];

interface Props { agentName: string; }

export function AssignedTicketsClient({ agentName }: Props) {
  const [tickets, setTickets] = useState<AssignedTicket[]>(TICKETS);
  const [sortKey, setSortKey] = useState<"priority" | "slaMinutes" | "assignedAt">("priority");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterIssue, setFilterIssue] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [search, setSearch] = useState("");
  const [templateTicket, setTemplateTicket] = useState<AssignedTicket | null>(null);

  const filtered = useMemo(() => {
    let list = [...tickets];
    if (filterStatus !== "all") list = list.filter(t => t.status === filterStatus);
    if (filterIssue !== "all") list = list.filter(t => t.issueType === filterIssue);
    if (filterPriority !== "all") list = list.filter(t => t.priority === filterPriority);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.user.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) ||
        t.issueType.toLowerCase().includes(q) || t.email.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      let av: number, bv: number;
      if (sortKey === "priority") { av = PRIORITY_ORDER[a.priority]; bv = PRIORITY_ORDER[b.priority]; }
      else if (sortKey === "slaMinutes") { av = a.slaMinutes; bv = b.slaMinutes; }
      else { av = new Date(a.assignedAt).getTime(); bv = new Date(b.assignedAt).getTime(); }
      return sortDir === "desc" ? bv - av : av - bv;
    });
    return list;
  }, [tickets, filterStatus, filterIssue, filterPriority, search, sortKey, sortDir]);

  const updateStatus = (id: string, status: AssignedStatus) =>
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status } : t));

  const resolveTicket = (id: string) =>
    setTickets(prev => prev.filter(t => t.id !== id));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Assigned Tickets</h1>
        <p className="text-sm text-gray-500 mt-0.5">Tickets assigned to you — {agentName}</p>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 border-b border-gray-200">
        {TICKET_TABS.map(tab => (
          <Link key={tab.href} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.key === "assigned"
                ? "border-[#0f4c75] text-[#0f4c75]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}>
            {tab.label}
          </Link>
        ))}
      </div>

      <AssignedStatsBar tickets={tickets} />

      <AssignedFilters
        search={search} setSearch={setSearch}
        filterStatus={filterStatus} setFilterStatus={setFilterStatus}
        filterIssue={filterIssue} setFilterIssue={setFilterIssue}
        filterPriority={filterPriority} setFilterPriority={setFilterPriority}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        resultCount={filtered.length} totalCount={tickets.length}
      />

      <AssignedTable
        tickets={filtered}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        onUpdateStatus={updateStatus}
        onResolve={resolveTicket}
        onOpenTemplate={setTemplateTicket}
      />

      {templateTicket && (
        <TemplateResponseModal
          ticket={templateTicket}
          onClose={() => setTemplateTicket(null)}
        />
      )}
    </div>
  );
}
