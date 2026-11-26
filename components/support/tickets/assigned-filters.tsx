"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, X } from "lucide-react";

interface Props {
  search: string; setSearch: (v: string) => void;
  filterStatus: string; setFilterStatus: (v: string) => void;
  filterIssue: string; setFilterIssue: (v: string) => void;
  filterPriority: string; setFilterPriority: (v: string) => void;
  sortKey: string; setSortKey: (v: any) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  resultCount: number; totalCount: number;
}

export function AssignedFilters({
  search, setSearch,
  filterStatus, setFilterStatus,
  filterIssue, setFilterIssue,
  filterPriority, setFilterPriority,
  sortKey, setSortKey,
  sortDir, setSortDir,
  resultCount, totalCount,
}: Props) {
  const hasFilters = filterStatus !== "all" || filterIssue !== "all" || filterPriority !== "all" || !!search;
  const clearAll = () => { setSearch(""); setFilterStatus("all"); setFilterIssue("all"); setFilterPriority("all"); };

  return (
    <div className="space-y-3 bg-white border rounded-xl p-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by ticket ID, user, or issue…" className="pl-8 h-8 text-sm"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Sort by:</span>
          <Select value={sortKey} onValueChange={setSortKey}>
            <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="priority">Priority (High → Low)</SelectItem>
              <SelectItem value="slaMinutes">SLA Timer (Urgent first)</SelectItem>
              <SelectItem value="assignedAt">Assigned Date (Newest)</SelectItem>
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
            label: "Status", value: filterStatus, set: setFilterStatus,
            options: [["all","All Status"],["in_progress","In Progress"],["awaiting_response","Awaiting Response"],["pending_info","Pending Info"]],
          },
          {
            label: "Issue Type", value: filterIssue, set: setFilterIssue,
            options: [["all","All Issues"],["Nominee Add","Nominee Add"],["Trial Extension","Trial Extension"],["Payment Failed","Payment Failed"],["Will Document","Will Document"],["General Query","General Query"]],
          },
          {
            label: "Priority", value: filterPriority, set: setFilterPriority,
            options: [["all","All Priorities"],["critical","Critical"],["high","High"],["medium","Medium"],["low","Low"]],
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
