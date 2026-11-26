"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, X } from "lucide-react";
import type { EscSortKey } from "./escalated-tickets-client";

interface Props {
  search: string; setSearch: (v: string) => void;
  filterPriority: string; setFilterPriority: (v: string) => void;
  filterReason: string; setFilterReason: (v: string) => void;
  filterStatus: string; setFilterStatus: (v: string) => void;
  filterEscTo: string; setFilterEscTo: (v: string) => void;
  sortKey: EscSortKey; setSortKey: (v: EscSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  resultCount: number; totalCount: number;
}

export function EscalatedFilters({
  search, setSearch, filterPriority, setFilterPriority,
  filterReason, setFilterReason, filterStatus, setFilterStatus,
  filterEscTo, setFilterEscTo, sortKey, setSortKey, sortDir, setSortDir,
  resultCount, totalCount,
}: Props) {
  const hasFilters = filterPriority !== "all" || filterReason !== "all" || filterStatus !== "all" || filterEscTo !== "all" || !!search;
  const clearAll = () => { setSearch(""); setFilterPriority("all"); setFilterReason("all"); setFilterStatus("all"); setFilterEscTo("all"); };

  return (
    <div className="space-y-3 bg-white border rounded-xl p-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by ID, user, issue, or escalation note…" className="pl-8 h-8 text-sm"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Sort:</span>
          <Select value={sortKey} onValueChange={v => setSortKey(v as EscSortKey)}>
            <SelectTrigger className="h-8 text-xs w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="waitingHours">Waiting Time (Longest)</SelectItem>
              <SelectItem value="priority">Priority (Critical first)</SelectItem>
              <SelectItem value="escalationReason">Escalation Reason (A–Z)</SelectItem>
              <SelectItem value="createdAt">Created Date (Newest)</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0"
            onClick={() => setSortDir(sortDir === "asc" ? "desc" : "asc")}>
            <ArrowUpDown className="h-3.5 w-3.5" />
          </Button>
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground gap-1" onClick={clearAll}>
            <X className="h-3.5 w-3.5" /> Clear
          </Button>
        )}
        <span className="text-xs text-muted-foreground ml-auto">{resultCount} of {totalCount}</span>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        {[
          {
            label: "Priority", value: filterPriority, set: setFilterPriority,
            options: [["all","All Priorities"],["critical","🔴 Critical"],["high","🟠 High"]],
          },
          {
            label: "Reason", value: filterReason, set: setFilterReason,
            options: [
              ["all","All Reasons"],
              ["Verification Delay","Verification Delay"],
              ["Complex Issue","Complex Issue"],
              ["SLA Breached","SLA Breached"],
              ["User Complaint","User Complaint"],
              ["Legal / Compliance","Legal / Compliance"],
              ["Payment Dispute","Payment Dispute"],
              ["Emergency Access","Emergency Access"],
            ],
          },
          {
            label: "Status", value: filterStatus, set: setFilterStatus,
            options: [["all","All Status"],["escalated","Escalated"],["under_review","Under Review"],["pending_manager","Pending Manager"],["resolved","Resolved"]],
          },
          {
            label: "Escalated To", value: filterEscTo, set: setFilterEscTo,
            options: [
              ["all","All"],
              ["Senior Support Manager","Senior Manager"],
              ["Finance Team","Finance Team"],
              ["Legal Counsel","Legal Counsel"],
              ["Technical Team","Technical Team"],
              ["Customer Success Manager","Customer Success"],
            ],
          },
        ].map(f => (
          <div key={f.label} className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground whitespace-nowrap">{f.label}:</span>
            <Select value={f.value} onValueChange={f.set}>
              <SelectTrigger className={`h-8 text-xs w-44 ${f.value !== "all" ? "border-[#0f4c75] text-[#0f4c75]" : ""}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>
    </div>
  );
}
