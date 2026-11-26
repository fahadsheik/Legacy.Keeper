"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, X } from "lucide-react";
import type { ProtocolSortKey } from "./escalation-protocols-client";

interface Props {
  search: string; setSearch: (v: string) => void;
  filterTrigger: string; setFilterTrigger: (v: string) => void;
  filterSeverity: string; setFilterSeverity: (v: string) => void;
  sortKey: ProtocolSortKey; setSortKey: (v: ProtocolSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  resultCount: number; totalCount: number;
}

export function ProtocolFilters({
  search, setSearch, filterTrigger, setFilterTrigger,
  filterSeverity, setFilterSeverity, sortKey, setSortKey,
  sortDir, setSortDir, resultCount, totalCount,
}: Props) {
  const hasFilters = filterTrigger !== "all" || filterSeverity !== "all" || !!search;
  const clearAll = () => { setSearch(""); setFilterTrigger("all"); setFilterSeverity("all"); };

  return (
    <div className="space-y-3 bg-white border rounded-xl p-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search protocols by name or trigger…" className="pl-8 h-8 text-sm"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort:</span>
          <Select value={sortKey} onValueChange={v => setSortKey(v as ProtocolSortKey)}>
            <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Protocol Name (A–Z)</SelectItem>
              <SelectItem value="lastUpdated">Last Updated (Recent)</SelectItem>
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
          { label: "Trigger", value: filterTrigger, set: setFilterTrigger,
            options: [["all","All Triggers"],["SLA Breach","SLA Breach"],["Verification Delay","Verification Delay"],["Legal / Compliance","Legal / Compliance"],["Payment Dispute","Payment Dispute"],["User Complaint","User Complaint"],["Emergency Access","Emergency Access"]] },
          { label: "Severity", value: filterSeverity, set: setFilterSeverity,
            options: [["all","All Severity"],["critical","Critical"],["high","High"],["medium","Medium"]] },
        ].map(f => (
          <div key={f.label} className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">{f.label}:</span>
            <Select value={f.value} onValueChange={f.set}>
              <SelectTrigger className={`h-8 text-xs w-44 ${f.value !== "all" ? "border-[#0f4c75] text-[#0f4c75]" : ""}`}><SelectValue /></SelectTrigger>
              <SelectContent>{f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        ))}
      </div>
    </div>
  );
}
