"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, X } from "lucide-react";
import type { VQSortKey } from "./verification-queue-client";

interface Props {
  search: string; setSearch: (v: string) => void;
  filterReason: string; setFilterReason: (v: string) => void;
  filterStatus: string; setFilterStatus: (v: string) => void;
  filterPriority: string; setFilterPriority: (v: string) => void;
  sortKey: VQSortKey; setSortKey: (v: VQSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  resultCount: number; totalCount: number;
}

export function VerificationFilters({
  search, setSearch, filterReason, setFilterReason,
  filterStatus, setFilterStatus, filterPriority, setFilterPriority,
  sortKey, setSortKey, sortDir, setSortDir, resultCount, totalCount,
}: Props) {
  const hasFilters = filterReason !== "all" || filterStatus !== "all" || filterPriority !== "all" || !!search;
  const clearAll = () => { setSearch(""); setFilterReason("all"); setFilterStatus("all"); setFilterPriority("all"); };

  return (
    <div className="space-y-3 bg-white border rounded-xl p-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by request ID, requestor, or user name…" className="pl-8 h-8 text-sm"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort:</span>
          <Select value={sortKey} onValueChange={v => setSortKey(v as VQSortKey)}>
            <SelectTrigger className="h-8 text-xs w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="timeLeftMinutes">Time Left (Urgent first)</SelectItem>
              <SelectItem value="requestedAt">Request Date (Newest)</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0"
            onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}>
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
          { label: "Reason", value: filterReason, set: setFilterReason,
            options: [["all","All Reasons"],["Medical","Medical"],["Legal","Legal"],["Financial","Financial"],["Death","Death"],["Incapacitation","Incapacitation"]] },
          { label: "Status", value: filterStatus, set: setFilterStatus,
            options: [["all","All Status"],["pending","Pending"],["approved","Approved"],["denied","Denied"],["info_requested","Info Requested"]] },
          { label: "Priority", value: filterPriority, set: setFilterPriority,
            options: [["all","All Priorities"],["urgent","Urgent"],["high","High"],["normal","Normal"]] },
        ].map(f => (
          <div key={f.label} className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">{f.label}:</span>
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
