"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, ArrowUpDown, X } from "lucide-react";
import type { UserSortKey } from "./user-lookup-client";

interface Props {
  search: string; setSearch: (v: string) => void;
  filterPlan: string; setFilterPlan: (v: string) => void;
  filterStatus: string; setFilterStatus: (v: string) => void;
  sortKey: UserSortKey; setSortKey: (v: UserSortKey) => void;
  sortDir: "asc" | "desc"; setSortDir: (v: "asc" | "desc") => void;
  resultCount: number; totalCount: number;
}

export function UserLookupFilters({
  search, setSearch, filterPlan, setFilterPlan, filterStatus, setFilterStatus,
  sortKey, setSortKey, sortDir, setSortDir, resultCount, totalCount,
}: Props) {
  const hasFilters = filterPlan !== "all" || filterStatus !== "all" || !!search;
  const clearAll = () => { setSearch(""); setFilterPlan("all"); setFilterStatus("all"); };

  return (
    <div className="space-y-3 bg-white border rounded-xl p-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, phone, or user ID…"
            className="pl-8 h-9 text-sm"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Sort:</span>
          <Select value={sortKey} onValueChange={v => setSortKey(v as UserSortKey)}>
            <SelectTrigger className="h-8 text-xs w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name (A–Z)</SelectItem>
              <SelectItem value="lastActive">Last Active (Recent)</SelectItem>
              <SelectItem value="plan">Plan Type (A–Z)</SelectItem>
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
        <span className="text-xs text-muted-foreground ml-auto">{resultCount} of {totalCount} users</span>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Plan Type:</span>
          <Select value={filterPlan} onValueChange={setFilterPlan}>
            <SelectTrigger className={`h-8 text-xs w-36 ${filterPlan !== "all" ? "border-[#0f4c75] text-[#0f4c75]" : ""}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Plans</SelectItem>
              <SelectItem value="trial">Trial</SelectItem>
              <SelectItem value="basic">Basic</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Status:</span>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className={`h-8 text-xs w-36 ${filterStatus !== "all" ? "border-[#0f4c75] text-[#0f4c75]" : ""}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
