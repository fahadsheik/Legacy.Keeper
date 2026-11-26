"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ResolvedStatsBar } from "./resolved-stats-bar";
import { ResolvedFilters } from "./resolved-filters";
import { ResolvedTable } from "./resolved-table";
import { ResolutionTrends } from "./resolution-trends";

export interface ResolvedTicket {
  id: string;
  user: string;
  email: string;
  issueType: string;
  priority: "critical" | "high" | "medium" | "low";
  resolvedDate: string;
  resolvedBy: string;
  resolutionTimeMinutes: number;
  firstResponseMinutes: number;
  messageCount: number;
  csat: number | null;       // 1–5 or null if not rated
  csatComment: string | null;
  resolutionNote: string;
  channel: "email" | "chat" | "phone";
  tags: string[];
  reopened: boolean;
}

export const RESOLVED_TICKETS: ResolvedTicket[] = [
  { id: "T005", user: "Rakesh Gupta",   email: "rakesh@example.com",  issueType: "Password Reset",   priority: "high",     resolvedDate: "2025-04-25T14:30:00Z", resolvedBy: "Riya Kapoor",  resolutionTimeMinutes: 28,  firstResponseMinutes: 5,  messageCount: 4,  csat: 5, csatComment: "Very quick and helpful!", resolutionNote: "Sent password reset link. User confirmed access restored.", channel: "chat",  tags: ["password", "login"],       reopened: false },
  { id: "T006", user: "Meera Patel",    email: "meera@example.com",   issueType: "Subscription",     priority: "medium",   resolvedDate: "2025-04-24T11:00:00Z", resolvedBy: "Karan Mehta",  resolutionTimeMinutes: 45,  firstResponseMinutes: 8,  messageCount: 3,  csat: 4, csatComment: "Good support, resolved quickly.", resolutionNote: "Activated subscription manually after payment verification.", channel: "email", tags: ["subscription", "payment"], reopened: false },
  { id: "T007", user: "Priya Sharma",   email: "priya@example.com",   issueType: "Account Access",   priority: "critical", resolvedDate: "2025-04-24T09:15:00Z", resolvedBy: "Amit Tiwari",  resolutionTimeMinutes: 62,  firstResponseMinutes: 3,  messageCount: 7,  csat: 5, csatComment: "Excellent! Resolved my emergency access issue.", resolutionNote: "Verified identity via video call. Restored account access.", channel: "phone", tags: ["emergency", "access"],     reopened: false },
  { id: "T008", user: "Rahul Verma",    email: "rahul@example.com",   issueType: "Document Upload",  priority: "low",      resolvedDate: "2025-04-23T16:45:00Z", resolvedBy: "Riya Kapoor",  resolutionTimeMinutes: 15,  firstResponseMinutes: 12, messageCount: 2,  csat: 4, csatComment: null, resolutionNote: "Guided user to compress PDF. Upload succeeded.", channel: "chat",  tags: ["pdf", "upload"],           reopened: false },
  { id: "T009", user: "Ananya Patel",   email: "ananya@example.com",  issueType: "Nominee Setup",    priority: "medium",   resolvedDate: "2025-04-23T13:00:00Z", resolvedBy: "Karan Mehta",  resolutionTimeMinutes: 30,  firstResponseMinutes: 6,  messageCount: 3,  csat: 3, csatComment: "Took a bit long but resolved.", resolutionNote: "Walked user through nominee invitation flow step by step.", channel: "email", tags: ["nominee"],                 reopened: false },
  { id: "T010", user: "Vikram Singh",   email: "vikram@example.com",  issueType: "Payment Failed",   priority: "high",     resolvedDate: "2025-04-22T10:30:00Z", resolvedBy: "Amit Tiwari",  resolutionTimeMinutes: 90,  firstResponseMinutes: 4,  messageCount: 8,  csat: 2, csatComment: "Took too long to resolve the refund.", resolutionNote: "Coordinated with Razorpay. Refund processed. Subscription activated.", channel: "email", tags: ["refund", "razorpay"],      reopened: false },
  { id: "T011", user: "Kavya Iyer",     email: "kavya@example.com",   issueType: "Will Document",    priority: "medium",   resolvedDate: "2025-04-22T08:00:00Z", resolvedBy: "Riya Kapoor",  resolutionTimeMinutes: 20,  firstResponseMinutes: 7,  messageCount: 2,  csat: 5, csatComment: "Super helpful and fast!", resolutionNote: "Explained auto-save feature. User confirmed will saved correctly.", channel: "chat",  tags: ["will", "document"],        reopened: false },
  { id: "T013", user: "Rohan Das",      email: "rohan@example.com",   issueType: "Trustee Invite",   priority: "low",      resolvedDate: "2025-04-21T15:20:00Z", resolvedBy: "Karan Mehta",  resolutionTimeMinutes: 12,  firstResponseMinutes: 10, messageCount: 2,  csat: 4, csatComment: null, resolutionNote: "Resent trustee invitation email. Confirmed delivery.", channel: "email", tags: ["trustee", "invite"],       reopened: false },
  { id: "T014", user: "Sneha Kulkarni", email: "sneha@example.com",   issueType: "Account Access",   priority: "high",     resolvedDate: "2025-04-20T12:00:00Z", resolvedBy: "Amit Tiwari",  resolutionTimeMinutes: 55,  firstResponseMinutes: 2,  messageCount: 6,  csat: 5, csatComment: "Amazing support team!", resolutionNote: "2FA reset completed. User regained access.", channel: "phone", tags: ["2fa", "login"],            reopened: true  },
  { id: "T015", user: "Arjun Reddy",    email: "arjun@example.com",   issueType: "Subscription",     priority: "medium",   resolvedDate: "2025-04-19T09:45:00Z", resolvedBy: "Riya Kapoor",  resolutionTimeMinutes: 35,  firstResponseMinutes: 9,  messageCount: 3,  csat: 3, csatComment: "Average experience.", resolutionNote: "Extended trial by 7 days as goodwill gesture.", channel: "email", tags: ["trial", "extension"],      reopened: false },
];

export type ResolvedSortKey = "resolvedDate" | "resolutionTimeMinutes" | "csat";

const TICKET_TABS = [
  { label: "Open Tickets",      href: "/support/tickets/open",      key: "open" },
  { label: "My Assigned",       href: "/support/tickets/assigned",  key: "assigned" },
  { label: "Resolved Tickets",  href: "/support/tickets/resolved",  key: "resolved" },
  { label: "Escalated Tickets", href: "/support/tickets/escalated", key: "escalated" },
];

export function ResolvedTicketsClient() {
  const [tickets, setTickets] = useState<ResolvedTicket[]>(RESOLVED_TICKETS);
  const [sortKey, setSortKey] = useState<ResolvedSortKey>("resolvedDate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterIssue, setFilterIssue] = useState("all");
  const [filterCsat, setFilterCsat] = useState("all");
  const [filterAgent, setFilterAgent] = useState("all");
  const [filterPeriod, setFilterPeriod] = useState("all");
  const [search, setSearch] = useState("");
  const [showTrends, setShowTrends] = useState(false);

  const filtered = useMemo(() => {
    let list = [...tickets];
    if (filterIssue !== "all") list = list.filter(t => t.issueType === filterIssue);
    if (filterCsat !== "all") {
      if (filterCsat === "5") list = list.filter(t => t.csat === 5);
      else if (filterCsat === "4+") list = list.filter(t => t.csat !== null && t.csat >= 4);
      else if (filterCsat === "3-") list = list.filter(t => t.csat !== null && t.csat <= 3);
      else if (filterCsat === "unrated") list = list.filter(t => t.csat === null);
    }
    if (filterAgent !== "all") list = list.filter(t => t.resolvedBy === filterAgent);
    if (filterPeriod !== "all") {
      const now = Date.now();
      const days = filterPeriod === "7d" ? 7 : filterPeriod === "30d" ? 30 : 90;
      list = list.filter(t => (now - new Date(t.resolvedDate).getTime()) / 86400000 <= days);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.user.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) ||
        t.issueType.toLowerCase().includes(q) || t.email.toLowerCase().includes(q) ||
        t.resolutionNote.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      let av: number, bv: number;
      if (sortKey === "resolvedDate") { av = new Date(a.resolvedDate).getTime(); bv = new Date(b.resolvedDate).getTime(); }
      else if (sortKey === "resolutionTimeMinutes") { av = a.resolutionTimeMinutes; bv = b.resolutionTimeMinutes; }
      else { av = a.csat ?? 0; bv = b.csat ?? 0; }
      return sortDir === "desc" ? bv - av : av - bv;
    });
    return list;
  }, [tickets, filterIssue, filterCsat, filterAgent, filterPeriod, search, sortKey, sortDir]);

  const handleReopen = (id: string) =>
    setTickets(prev => prev.map(t => t.id === id ? { ...t, reopened: true } : t));

  const handleExport = () => {
    const csv = [
      ["Ticket ID", "User", "Email", "Issue Type", "Priority", "Resolved Date", "Resolved By", "Resolution Time (min)", "First Response (min)", "CSAT", "Comment"],
      ...filtered.map(t => [t.id, t.user, t.email, t.issueType, t.priority, new Date(t.resolvedDate).toLocaleDateString("en-IN"), t.resolvedBy, t.resolutionTimeMinutes, t.firstResponseMinutes, t.csat ?? "N/A", t.csatComment ?? ""]),
    ].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "resolved-tickets.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resolved Tickets</h1>
          <p className="text-sm text-gray-500 mt-0.5">Archive of completed support interactions</p>
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 border-b border-gray-200">
        {TICKET_TABS.map(tab => (
          <Link key={tab.href} href={tab.href}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab.key === "resolved"
                ? "border-[#0f4c75] text-[#0f4c75]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}>
            {tab.label}
          </Link>
        ))}
      </div>

      <ResolvedStatsBar tickets={tickets} />

      <ResolvedFilters
        search={search} setSearch={setSearch}
        filterIssue={filterIssue} setFilterIssue={setFilterIssue}
        filterCsat={filterCsat} setFilterCsat={setFilterCsat}
        filterAgent={filterAgent} setFilterAgent={setFilterAgent}
        filterPeriod={filterPeriod} setFilterPeriod={setFilterPeriod}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        resultCount={filtered.length} totalCount={tickets.length}
        onExport={handleExport}
        showTrends={showTrends} setShowTrends={setShowTrends}
      />

      {showTrends && <ResolutionTrends tickets={tickets} />}

      <ResolvedTable
        tickets={filtered}
        sortKey={sortKey} setSortKey={setSortKey}
        sortDir={sortDir} setSortDir={setSortDir}
        onReopen={handleReopen}
      />
    </div>
  );
}
