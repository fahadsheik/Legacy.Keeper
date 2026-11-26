"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

interface Props {
  search: string; setSearch: (v: string) => void;
  filterType: string; setFilterType: (v: string) => void;
  filterStatus: string; setFilterStatus: (v: string) => void;
  resultCount: number; totalCount: number;
}

export function MaterialsFilters({ search, setSearch, filterType, setFilterType, filterStatus, setFilterStatus, resultCount, totalCount }: Props) {
  const hasFilters = filterType !== "all" || filterStatus !== "all" || !!search;
  const clearAll = () => { setSearch(""); setFilterType("all"); setFilterStatus("all"); };

  return (
    <div className="flex items-center gap-3 flex-wrap bg-white border rounded-xl p-3">
      <div className="relative flex-1 min-w-48">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search materials…" className="pl-8 h-8 text-sm"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {[
        { label: "Type", value: filterType, set: setFilterType,
          options: [["all","All Types"],["Banner","Banner"],["Email Template","Email Template"],["Social Post","Social Post"],["Video","Video"],["Brochure","Brochure"],["Landing Page","Landing Page"]] },
        { label: "Status", value: filterStatus, set: setFilterStatus,
          options: [["all","All Status"],["Approved","Approved"],["Pending Review","Pending Review"],["Rejected","Rejected"],["Draft","Draft"]] },
      ].map(f => (
        <div key={f.label} className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">{f.label}:</span>
          <Select value={f.value} onValueChange={f.set}>
            <SelectTrigger className={`h-8 text-xs w-40 ${f.value !== "all" ? "border-[#0a2642] text-[#0a2642]" : ""}`}><SelectValue /></SelectTrigger>
            <SelectContent>{f.options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      ))}
      {hasFilters && (
        <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground gap-1" onClick={clearAll}>
          <X className="h-3.5 w-3.5" /> Clear
        </Button>
      )}
      <span className="text-xs text-muted-foreground ml-auto">{resultCount} of {totalCount}</span>
    </div>
  );
}
