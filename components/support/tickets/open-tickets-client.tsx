"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { TicketFilters } from "./ticket-filters";
import { TicketTable } from "./ticket-table";
import { BatchActionsBar } from "./batch-actions-bar";
import { TicketStatsBar } from "./ticket-stats-bar";

export type Priority = "critical" | "high" | "medium" | "low";
export type SLAStatus = "breached" | "at_risk" | "on_track";
export type IssueType =
  | "Account Access"
  | "Payment Failed"
  | "Document Upload"
  | "Emergency Access"
  | "Nominee Setup"
  | "Subscription"
  | "Trustee Invite"
  | "Other";

export interface Ticket {
  id: string;
  user: string;
  email: string;
  issueType: IssueType;
  priority: Priority;
  slaMinutes: number;       // minutes remaining (negative = breached)
  slaStatus: SLAStatus;
  status: "open";
  assignee: string | null;
  created: string;          // ISO string
  channel: "email" | "chat" | "phone";
  tags: string[];
}

const TICKETS: Ticket[] = [
  { id: "T001", user: "Priya Sharma",   email: "priya@example.com",  issueType: "Account Access",  priority: "critical", slaMinutes: 14,   slaStatus: "at_risk",  status: "open", assignee: null,          created: "2025-04-29T07:10:00Z", channel: "chat",  tags: ["login", "2fa"] },
  { id: "T002", user: "Rahul Verma",    email: "rahul@example.com",  issueType: "Payment Failed",  priority: "high",     slaMinutes: 45,   slaStatus: "on_track", status: "open", assignee: "Riya Kapoor", created: "2025-04-29T06:30:00Z", channel: "email", tags: ["razorpay"] },
  { id: "T003", user: "Ananya Patel",   email: "ananya@example.com", issueType: "Emergency Access",priority: "critical", slaMinutes: -22,  slaStatus: "breached", status: "open", assignee: null,          created: "2025-04-29T05:00:00Z", channel: "email", tags: ["emergency", "vault"] },
  { id: "T004", user: "Vikram Singh",   email: "vikram@example.com", issueType: "Document Upload", priority: "medium",   slaMinutes: 120,  slaStatus: "on_track", status: "open", assignee: "Karan Mehta", created: "2025-04-29T08:00:00Z", channel: "chat",  tags: ["pdf", "size-limit"] },
  { id: "T005", user: "Meera Nair",     email: "meera@example.com",  issueType: "Subscription",    priority: "high",     slaMinutes: -5,   slaStatus: "breached", status: "open", assignee: null,          created: "2025-04-29T04:45:00Z", channel: "phone", tags: ["trial", "payment"] },
  { id: "T006", user: "Aditya Joshi",   email: "aditya@example.com", issueType: "Nominee Setup",   priority: "medium",   slaMinutes: 200,  slaStatus: "on_track", status: "open", assignee: "Riya Kapoor", created: "2025-04-29T09:00:00Z", channel: "email", tags: ["nominee"] },
  { id: "T007", user: "Kavya Iyer",     email: "kavya@example.com",  issueType: "Trustee Invite",  priority: "low",      slaMinutes: 480,  slaStatus: "on_track", status: "open", assignee: null,          created: "2025-04-29T09:30:00Z", channel: "email", tags: ["invite", "email"] },
  { id: "T008", user: "Rohan Das",      email: "rohan@example.com",  issueType: "Account Access",  priority: "high",     slaMinutes: 30,   slaStatus: "at_risk",  status: "open", assignee: null,          created: "2025-04-29T06:00:00Z", channel: "chat",  tags: ["password-reset"] },
  { id: "T009", user: "Sneha Kulkarni", email: "sneha@example.com",  issueType: "Payment Failed",  priority: "critical", slaMinutes: -60,  slaStatus: "breached", status: "open", assignee: "Amit Tiwari", created: "2025-04-29T03:00:00Z", channel: "email", tags: ["refund", "razorpay"] },
  { id: "T010", user: "Arjun Reddy",    email: "arjun@example.com",  issueType: "Document Upload", priority: "low",      slaMinutes: 600,  slaStatus: "on_track", status: "open", assignee: null,          created: "2025-04-29T10:00:00Z", channel: "chat",  tags: ["will", "pdf"] },
  { id: "T011", user: "Divya Sharma",   email: "divya@example.com",  issueType: "Emergency Access",priority: "critical", slaMinutes: 8,    slaStatus: "at_risk",  status: "open", assignee: null,          created: "2025-04-29T07:50:00Z", channel: "phone", tags: ["emergency"] },
  { id: "T012", user: "Suresh Rao",     email: "suresh@example.com", issueType: "Other",           priority: "low",      slaMinutes: 720,  slaStatus: "on_track", status: "open", assignee: "Karan Mehta", created: "2025-04-29T10:15:00Z", channel: "email", tags: ["general"] },
];

export type SortKey = "priority" | "slaMinutes" | "created";

const PRIORITY_ORDER: Record<Priority, number> = { critical: 4, high: 3, medium: 2, low: 1 };

export function OpenTicketsClient() {
  const [tickets, setTickets] = useState<Ticket[]>(TICKETS);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<SortKey>("priority");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterIssue, setFilterIssue] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterSLA, setFilterSLA] = useState("all");
  const [filterAssignee, setFilterAssignee] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let list = [...tickets];
    if (filterIssue !== "all") list = list.filter(t => t.issueType === filterIssue);
    if (filterPriority !== "all") list = list.filter(t => t.priority === filterPriority);
    if (filterSLA !== "all") list = list.filter(t => t.slaStatus === filterSLA);
    if (filterAssignee === "unassigned") list = list.filter(t => !t.assignee);
    else if (filterAssignee === "assigned") list = list.filter(t => !!t.assignee);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.user.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.issueType.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      let av: number, bv: number;
      if (sortKey === "priority") { av = PRIORITY_ORDER[a.priority]; bv = PRIORITY_ORDER[b.priority]; }
      else if (sortKey === "slaMinutes") { av = a.slaMinutes; bv = b.slaMinutes; }
      else { av = new Date(a.created).getTime(); bv = new Date(b.created).getTime(); }
      return sortDir === "desc" ? bv - av : av - bv;
    });
    return list;
  }, [tickets, filterIssue, filterPriority, filterSLA, filterAssignee, search, sortKey, sortDir]);

  const toggleSelect = (id: string) => {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  };
  const toggleAll = () =>
    setSelected(selected.size === filtered.length ? new Set() : new Set(filtered.map(t => t.id)));

  const updateTickets = (ids: Set<string>, updates: Partial<Ticket>) => {
    setTickets(prev => prev.map(t => ids.has(t.id) ? { ...t, ...updates } : t));
    setSelected(new Set());
  };

  const changePriority = (id: string, priority: Priority) =>
    setTickets(prev => prev.map(t => t.id === id ? { ...t, priority } : t));

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Open Tickets</h1>
        <p className="text-sm text-gray-500 mt-0.5">Queue management — all unresolved tickets</p>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 border-b border-gray-200">
        {[
          { label: "Open Tickets",      href: "/support/tickets/open",      active: true },
          { label: "My Assigned",       href: "/support/tickets/assigned",  active: false },
          { label: "Resolved Tickets",  href: "/support/tickets/resolved",  active: false },
          { label: "Escalated Tickets", href: "/support/tickets/escalated", active: false },
        ].map(tab => (
          <Link key={tab.href} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.active
                ? "border-[#0f4c75] text-[#0f4c75]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}>
            {tab.label}
          </Link>
        ))}
      </div>

      <TicketStatsBar tickets={tickets} />

      {selected.size > 0 && (
        <BatchActionsBar
          selected={selected}
          onAssignSelf={() => updateTickets(selected, { assignee: "Me" })}
          onEscalate={() => updateTickets(selected, { priority: "critical" })}
          onClear={() => setSelected(new Set())}
        />
      )}

      <TicketFilters
        search={search} setSearch={setSearch}
        filterIssue={filterIssue} setFilterIssue={setFilterIssue}
        filterPriority={filterPriority} setFilterPriority={setFilterPriority}
        filterSLA={filterSLA} setFilterSLA={setFilterSLA}
        filterAssignee={filterAssignee} setFilterAssignee={setFilterAssignee}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        resultCount={filtered.length}
        totalCount={tickets.length}
      />

      <TicketTable
        tickets={filtered}
        selected={selected}
        onToggleSelect={toggleSelect}
        onToggleAll={toggleAll}
        onChangePriority={changePriority}
        sortKey={sortKey}
        setSortKey={setSortKey}
        sortDir={sortDir}
        setSortDir={setSortDir}
      />
    </div>
  );
}
