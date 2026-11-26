"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, X, Plus } from "lucide-react";
import type { GuideSortKey } from "./feature-guides-client";

interface Props {
  search: string; setSearch: (v: string) => void;
  filterCategory: string; setFilterCategory: (v: string) => void;
  sortKey: GuideSortKey; setSortKey: (v: GuideSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  resultCount: number; totalCount: number;
}

export function GuideFilters({
  search, setSearch, filterCategory, setFilterCategory,
  sortKey, setSortKey, sortDir, setSortDir, resultCount, totalCount,
}: Props) {
  const hasFilters = filterCategory !== "all" || !!search;
  const clearAll = () => { setSearch(""); setFilterCategory("all"); };

  return (
    <div className="space-y-3 bg-white border rounded-xl p-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search guides by title, summary, or tag…" className="pl-8 h-8 text-sm"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort:</span>
          <Select value={sortKey} onValueChange={v => setSortKey(v as GuideSortKey)}>
            <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="title">Title (A–Z)</SelectItem>
              <SelectItem value="usageCount">Usage Count (High–Low)</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0"
            onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}>
            <ArrowUpDown className="h-3.5 w-3.5" />
          </Button>
        </div>
        <Button size="sm" className="h-8 text-xs gap-1.5 bg-[#0f4c75] hover:bg-[#0f4c75]/90">
          <Plus className="h-3.5 w-3.5" /> Add Guide
        </Button>
        {hasFilters && (
          <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground gap-1" onClick={clearAll}>
            <X className="h-3.5 w-3.5" /> Clear
          </Button>
        )}
        <span className="text-xs text-muted-foreground ml-auto">{resultCount} of {totalCount}</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground">Category:</span>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className={`h-8 text-xs w-44 ${filterCategory !== "all" ? "border-[#0f4c75] text-[#0f4c75]" : ""}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[["all","All Categories"],["Troubleshooting","Troubleshooting"],["Features","Features"],["Account","Account"],["Billing","Billing"],["Emergency","Emergency"],["Onboarding","Onboarding"]].map(([v, l]) => (
              <SelectItem key={v} value={v}>{l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
