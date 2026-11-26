"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, Download, BarChart2, X } from "lucide-react";
import type { ResolvedSortKey } from "./resolved-tickets-client";

interface Props {
  search: string; setSearch: (v: string) => void;
  filterIssue: string; setFilterIssue: (v: string) => void;
  filterCsat: string; setFilterCsat: (v: string) => void;
  filterAgent: string; setFilterAgent: (v: string) => void;
  filterPeriod: string; setFilterPeriod: (v: string) => void;
  sortKey: ResolvedSortKey; setSortKey: (v: ResolvedSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  resultCount: number; totalCount: number;
  onExport: () => void;
  showTrends: boolean; setShowTrends: (v: boolean) => void;
}

export function ResolvedFilters({
  search, setSearch, filterIssue, setFilterIssue, filterCsat, setFilterCsat,
  filterAgent, setFilterAgent, filterPeriod, setFilterPeriod,
  sortKey, setSortKey, sortDir, setSortDir,
  resultCount, totalCount, onExport, showTrends, setShowTrends,
}: Props) {
  const hasFilters = filterIssue !== "all" || filterCsat !== "all" || filterAgent !== "all" || filterPeriod !== "all" || !!search;
  const clearAll = () => { setSearch(""); setFilterIssue("all"); setFilterCsat("all"); setFilterAgent("all"); setFilterPeriod("all"); };

  return (
    <div className="space-y-3 bg-white border rounded-xl p-4">
      {/* Row 1 — search + sort + actions */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by ID, user, issue, or resolution note…" className="pl-8 h-8 text-sm"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Sort:</span>
          <Select value={sortKey} onValueChange={v => setSortKey(v as ResolvedSortKey)}>
            <SelectTrigger className="h-8 text-xs w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="resolvedDate">Resolved Date (Newest)</SelectItem>
              <SelectItem value="resolutionTimeMinutes">Resolution Time (Fastest)</SelectItem>
              <SelectItem value="csat">CSAT Score (High → Low)</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0"
            onClick={() => setSortDir(sortDir === "asc" ? "desc" : "asc")}>
            <ArrowUpDown className="h-3.5 w-3.5" />
          </Button>
        </div>

        <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={onExport}>
          <Download className="h-3.5 w-3.5" /> Export CSV
        </Button>
        <Button variant={showTrends ? "default" : "outline"} size="sm"
          className={`h-8 text-xs gap-1.5 ${showTrends ? "bg-[#0f4c75]" : ""}`}
          onClick={() => setShowTrends(!showTrends)}>
          <BarChart2 className="h-3.5 w-3.5" /> Trends
        </Button>

        {hasFilters && (
          <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground gap-1" onClick={clearAll}>
            <X className="h-3.5 w-3.5" /> Clear
          </Button>
        )}
        <span className="text-xs text-muted-foreground ml-auto">{resultCount} of {totalCount}</span>
      </div>

      {/* Row 2 — filters */}
      <div className="flex items-center gap-3 flex-wrap">
        {[
          {
            label: "Issue Type", value: filterIssue, set: setFilterIssue,
            options: [["all","All Issues"],["Password Reset","Password Reset"],["Subscription","Subscription"],["Account Access","Account Access"],["Document Upload","Document Upload"],["Nominee Setup","Nominee Setup"],["Payment Failed","Payment Failed"],["Will Document","Will Document"],["Trustee Invite","Trustee Invite"]],
          },
          {
            label: "CSAT Rating", value: filterCsat, set: setFilterCsat,
            options: [["all","All Ratings"],["5","⭐⭐⭐⭐⭐ (5)"],["4+","⭐⭐⭐⭐+ (4+)"],["3-","⭐⭐⭐ or below"],["unrated","Not Rated"]],
          },
          {
            label: "Agent", value: filterAgent, set: setFilterAgent,
            options: [["all","All Agents"],["Riya Kapoor","Riya Kapoor"],["Karan Mehta","Karan Mehta"],["Amit Tiwari","Amit Tiwari"]],
          },
          {
            label: "Period", value: filterPeriod, set: setFilterPeriod,
            options: [["all","All Time"],["7d","Last 7 days"],["30d","Last 30 days"],["90d","Last 90 days"]],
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
