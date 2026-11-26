"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, X } from "lucide-react";
import type { SortKey } from "./open-tickets-client";

interface Props {
  search: string; setSearch: (v: string) => void;
  filterIssue: string; setFilterIssue: (v: string) => void;
  filterPriority: string; setFilterPriority: (v: string) => void;
  filterSLA: string; setFilterSLA: (v: string) => void;
  filterAssignee: string; setFilterAssignee: (v: string) => void;
  sortKey: SortKey; setSortKey: (v: SortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  resultCount: number; totalCount: number;
}

export function TicketFilters({
  search, setSearch,
  filterIssue, setFilterIssue,
  filterPriority, setFilterPriority,
  filterSLA, setFilterSLA,
  filterAssignee, setFilterAssignee,
  sortKey, setSortKey,
  sortDir, setSortDir,
  resultCount, totalCount,
}: Props) {
  const hasFilters = filterIssue !== "all" || filterPriority !== "all" || filterSLA !== "all" || filterAssignee !== "all" || search;

  const clearAll = () => {
    setSearch(""); setFilterIssue("all"); setFilterPriority("all");
    setFilterSLA("all"); setFilterAssignee("all");
  };

  return (
    <div className="space-y-3 bg-white border rounded-xl p-4">
      {/* Search + sort row */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by ticket ID, user, or issue…" className="pl-8 h-8 text-sm"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Sort by:</span>
          <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
            <SelectTrigger className="h-8 text-xs w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="priority">Priority (High → Low)</SelectItem>
              <SelectItem value="slaMinutes">SLA Timer (Urgent first)</SelectItem>
              <SelectItem value="created">Created Date (Newest)</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0"
            onClick={() => setSortDir(sortDir === "asc" ? "desc" : "asc")}>
            <ArrowUpDown className="h-3.5 w-3.5" />
          </Button>
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground gap-1" onClick={clearAll}>
            <X className="h-3.5 w-3.5" /> Clear filters
          </Button>
        )}

        <span className="text-xs text-muted-foreground ml-auto">
          {resultCount} of {totalCount} tickets
        </span>
      </div>

      {/* Filter row */}
      <div className="flex items-center gap-3 flex-wrap">
        {[
          {
            label: "Issue Type", value: filterIssue, set: setFilterIssue,
            options: [
              ["all", "All Issue Types"],
              ["Account Access", "Account Access"],
              ["Payment Failed", "Payment Failed"],
              ["Document Upload", "Document Upload"],
              ["Emergency Access", "Emergency Access"],
              ["Nominee Setup", "Nominee Setup"],
              ["Subscription", "Subscription"],
              ["Trustee Invite", "Trustee Invite"],
              ["Other", "Other"],
            ],
          },
          {
            label: "Priority", value: filterPriority, set: setFilterPriority,
            options: [["all","All Priorities"],["critical","Critical"],["high","High"],["medium","Medium"],["low","Low"]],
          },
          {
            label: "SLA Status", value: filterSLA, set: setFilterSLA,
            options: [["all","All SLA"],["breached","Breached"],["at_risk","At Risk"],["on_track","On Track"]],
          },
          {
            label: "Assignee", value: filterAssignee, set: setFilterAssignee,
            options: [["all","All"],["unassigned","Unassigned"],["assigned","Assigned"]],
          },
        ].map(f => (
          <div key={f.label} className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground whitespace-nowrap">{f.label}:</span>
            <Select value={f.value} onValueChange={f.set}>
              <SelectTrigger className={`h-8 text-xs w-40 ${f.value !== "all" ? "border-[#0f4c75] text-[#0f4c75]" : ""}`}>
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
